const Wishlist = require('../models/Wishlist');
const WishlistItem = require('../models/WishlistItem');
const Product = require('../models/Product');

const getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get or create wishlist
    let wishlist = await Wishlist.findOne({ where: { userId } });
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId });
    }

    // Include items with product details
    const wishlistWithItems = await Wishlist.findOne({
      where: { id: wishlist.id },
      include: [{
        model: WishlistItem,
        as: 'items',
        include: [{
          model: Product,
          as: 'Product',
        }],
      }],
    });

    // const items = wishlistWithItems.items.map(item => ({
    //   ...item.toJSON(),
    //   product: item.Product,
    // }));

    // res.json({
    //   wishlist: {
    //     id: wishlistWithItems.id,
    //     items,
    //   },
    // });

    res.json({
        id: wishlist.id,
        items:wishlistWithItems.items
    })
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching wishlist' });
  }
};

const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;
    const userId = req.user.id;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID required' });
    }

    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Get or create wishlist
    let wishlist = await Wishlist.findOne({ where: { userId } });
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId });
    }

    // Check if item exists; ignore if already added (no duplicates)
    const existingItem = await WishlistItem.findOne({
      where: { wishlistId: wishlist.id, productId },
    });

    if (existingItem) {
      return res.status(400).json({ message: 'Product already in wishlist' });
    }

    await WishlistItem.create({
      wishlistId: wishlist.id,
      productId,
    });

    // Re-fetch for response
    // const updatedWishlist = await getWishlist(req, res).then(r => r);

    // res.status(201).json({
    //   message: 'Product added to wishlist',
    //   wishlist: updatedWishlist.wishlist,
    // });

    res.status(201).json({
        message: 'Product added to Wishlist',
        item:{
            id: wishlist.id,
            productId: product.id,
            wishlistId: wishlist.id,
            Product: product
        }
    })
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error adding to wishlist' });
  }
};

const removeFromWishlist = async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.user.id;

    const wishlistItem = await WishlistItem.findOne({
      where: { id: itemId },
      include: [{ model: Wishlist, where: { userId } }],
    });

    if (!wishlistItem) {
      return res.status(404).json({ error: 'Wishlist item not found' });
    }

    await wishlistItem.destroy();

    // Re-fetch wishlist
    // const updatedWishlist = await getWishlist(req, res).then(r => r);

    // res.json({
    //   message: 'Product removed from wishlist',
    //   wishlist: updatedWishlist.wishlist,
    // });
    res.status(200).json({
        message:'Product removed from wishlist',
        id:wishlistItem.id,
        productId:wishlistItem.productId,
        Product:wishlistItem.Product
    })
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error removing from wishlist' });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};