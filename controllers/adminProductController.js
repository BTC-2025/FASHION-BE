const Product = require('../models/Product');

const addProduct = async (req, res) => {

  try {
    const { name, description, price, category, imageUrl, stock = 0, tags = [], availableSizes = {} } = req.body;

    if (!name || !description || !price || !category) {
      return res.status(400).json({ error: 'Name, description, price, and category required' });
    }

    if (typeof availableSizes !== 'object' || Object.keys(availableSizes).length === 0) {
      return res.status(400).json({ error: 'availableSizes JSON required' });
    }

    const product = await Product.create({
      name,
      description,
      price,
      category,
      imageUrl,
      stock,
      tags: Array.isArray(tags) ? tags : [],
      availableSizes,
    });

    res.status(201).json({
      message: 'Product added successfully',
      product
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error adding product' });
  }
};

// module.exports = { addProduct };

// In adminProductController.js, replace addProduct with:
const addProducts = async (req, res) => {
  try {
    const products = req.body;  // Expect array
    if (!Array.isArray(products)) {
      return res.status(400).json({ error: 'Body must be an array of products' });
    }
    const createdProducts = await Product.bulkCreate(products);
    res.status(201).json({ message: 'Products added successfully', products: createdProducts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error adding products' });
  }
};

const updateProduct = async(req,res) =>{
  try{
    const {productId} = req.params
    const updates = req.body

    if(!productId){
      return res.status(400).json({error:"Product id is required"})
    }

    const product = await Product.findByPk(productId)
    if(!product){
      return res.status(404).json({error:"Product not found"})
    }

    Object.keys(updates).forEach(key =>{
      product[key] = updates[key]
    })
    await product.save()
    res.status(200).json({message:"Product Updated successfully", product})

  }catch(err){
    console.error(err)
    res.status(500).json({error:"Server Error"})
  }
}

const deleteProduct = async(req,res) =>{
  try{
    const {productId} = req.params
    console.log(productId)

    if(!productId){
      return res.status(400).json({error:"Product id is required"})
    }

    const product = await Product.findByPk(productId)
    if(!product){
      return res.status(404).json({error:"Product not found"})
    }

    await product.destroy()
    res.status(200).json({message:"Product deleted successfully"})

  }catch(err){
    console.error(err)
    res.status(500).json({error:"Server Error"})
  }
}

module.exports = { addProducts,addProduct,updateProduct,deleteProduct };