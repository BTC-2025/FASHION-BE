const express = require('express');
const { getAllProducts, getProductsByCategory, getProductById, getProductsBySize } = require('../controllers/productController');
const { authenticateUser } = require('../middleware/auth');

const router = express.Router();

// Public
router.get('/all', getAllProducts);
router.get('/category/:category', getProductsByCategory);

// Protected: Single (user auth for views)
router.get('/:id', authenticateUser, getProductById);
router.get('/by-size/:id',authenticateUser,getProductsBySize)

module.exports = router;