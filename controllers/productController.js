const Product = require('../models/Product');
const ProductView = require('../models/ProductView');
const SizeProfile = require('../models/SizeProfile')
const {Op} = require('sequelize')

const getAllProducts = async (req, res) => {
  try {
    const products = await Product.findAll({
      order: [['createdAt', 'DESC']],
    });
    res.json({ products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching products' });
  }
};

const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const queryCategory = category.toLowerCase()
    console.log("Searching for category:", queryCategory);
    const products = await Product.findAll({
      where: {
        category: { [Op.iLike]: queryCategory } // PostgreSQL
        // OR [Op.like] for MySQL if needed
      },
      order: [['createdAt', 'DESC']],
    });
    res.json({ products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching products by category' });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Increment view only if user (not admin)
    if (req.user) {
      const userId = req.user.id;
      await ProductView.upsert({ userId, productId: id });
    }

    const viewCount = await ProductView.count({ where: { productId: id } });

    res.json({
      product: { ...product.toJSON(), viewCount },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching product' });
  }
};

const getProductsBySize = async (req, res) => {
  try {
    // ✅ Correctly extract the `id` route param
    const sizeId = req.params.id;  
    const userId = req.user?.id;

    console.log("sizeId:", sizeId, "userId:", userId);

    // Validate inputs
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    if (!sizeId) {
      return res.status(400).json({ error: 'Size ID is required' });
    }

    // ✅ Fetch user's size profile
    const sizeProfile = await SizeProfile.findOne({ where: { id: sizeId, userId } });
    if (!sizeProfile) {
      return res.status(404).json({ error: 'Size profile not found' });
    }

    // ✅ Tolerance for matching
    const tolerance = {
      chest: 2,
      shoulder: 1,
      height: 3,
      waist: 2,
      hips: 2,
      inseam: 2,
      thigh: 1,
      rise: 1,
      neck: 1,
      armFit: 10,  // Temporarily relaxed
      shoeSize: 0.5,
    };

    // ✅ Fetch all products
    const products = await Product.findAll();

    // ✅ Filter products that match user's size
    const matchingProducts = products.filter(product => {
      const sizes = product.availableSizes;
      if (typeof sizes !== 'object' || !sizes) return false;

      for (const [variant, measurements] of Object.entries(sizes)) {
        if (!measurements) continue;

        // --- Unit Conversion Helpers ---
        const convertUnit = (value, fromUnit, toUnit) => {
          if (fromUnit === toUnit) return value;
          if (fromUnit === 'CM' && toUnit === 'IN') return value / 2.54;
          if (fromUnit === 'IN' && toUnit === 'CM') return value * 2.54;
          if (fromUnit === 'M') return (value * 100) / 2.54;  // M → CM → IN
          return value;
        };

        const convertShoeSize = (value, fromUnit, toUnit) => {
          if (fromUnit === toUnit) return value;
          if (fromUnit === 'US' && toUnit === 'EU') return value + 33.5;
          if (fromUnit === 'EU' && toUnit === 'US') return value - 33.5;
          return value;
        };

        // --- Prepare base data ---
        const prodUnit = measurements.sizeUnit || 'IN';
        const profileUnit = sizeProfile.sizeUnit;
        const prodShoeUnit = measurements.shoeSizeUnit || 'US';

        let matches = true;

        // --- Upper body checks ---
        if (sizeProfile.chest && measurements.chest != null) {
          const converted = convertUnit(measurements.chest, prodUnit, profileUnit);
          matches = matches && Math.abs(converted - sizeProfile.chest) <= tolerance.chest;
        }
        if (sizeProfile.shoulder && measurements.shoulder != null) {
          const converted = convertUnit(measurements.shoulder, prodUnit, profileUnit);
          matches = matches && Math.abs(converted - sizeProfile.shoulder) <= tolerance.shoulder;
        }
        if (sizeProfile.armFit && measurements.armFit != null) {
          const converted = convertUnit(measurements.armFit, prodUnit, profileUnit);
          matches = matches && Math.abs(converted - sizeProfile.armFit) <= tolerance.armFit;
        }
        if (sizeProfile.neck && measurements.neck != null) {
          const converted = convertUnit(measurements.neck, prodUnit, profileUnit);
          matches = matches && Math.abs(converted - sizeProfile.neck) <= tolerance.neck;
        }
        if (sizeProfile.height && measurements.height != null) {
          const converted = convertUnit(measurements.height, prodUnit, profileUnit);
          matches = matches && Math.abs(converted - sizeProfile.height) <= tolerance.height;
        }

        // --- Lower body checks ---
        if (sizeProfile.waist && measurements.waist != null) {
          const converted = convertUnit(measurements.waist, prodUnit, profileUnit);
          matches = matches && Math.abs(converted - sizeProfile.waist) <= tolerance.waist;
        }
        if (sizeProfile.hips && measurements.hips != null) {
          const converted = convertUnit(measurements.hips, prodUnit, profileUnit);
          matches = matches && Math.abs(converted - sizeProfile.hips) <= tolerance.hips;
        }
        if (sizeProfile.inseam && measurements.inseam != null) {
          const converted = convertUnit(measurements.inseam, prodUnit, profileUnit);
          matches = matches && Math.abs(converted - sizeProfile.inseam) <= tolerance.inseam;
        }
        if (sizeProfile.thigh && measurements.thigh != null) {
          const converted = convertUnit(measurements.thigh, prodUnit, profileUnit);
          matches = matches && Math.abs(converted - sizeProfile.thigh) <= tolerance.thigh;
        }
        if (sizeProfile.rise && measurements.rise != null) {
          const converted = convertUnit(measurements.rise, prodUnit, profileUnit);
          matches = matches && Math.abs(converted - sizeProfile.rise) <= tolerance.rise;
        }

        // --- Shoe Size check ---
        if (sizeProfile.shoeSize && measurements.shoeSize != null) {
          const converted = convertShoeSize(measurements.shoeSize, prodShoeUnit, sizeProfile.shoeSizeUnit);
          matches = matches && Math.abs(converted - sizeProfile.shoeSize) <= tolerance.shoeSize;
        }

        // --- Arm Length check (ENUM/string) ---
        if (sizeProfile.armLength && measurements.armLength) {
          matches = matches && sizeProfile.armLength === measurements.armLength;
        }

        if (matches) return true; // ✅ At least one variant fits
      }

      return false;
    });

    // ✅ Send the result
    res.json({
      message: `Found ${matchingProducts.length} matching products for size profile`,
      products: matchingProducts,
    });
  } catch (err) {
    console.error("Error in getProductsBySize:", err);
    res.status(500).json({ error: 'Server error fetching products by size' });
  }
};

module.exports = {
  getAllProducts,
  getProductsByCategory,
  getProductById,
  getProductsBySize
};