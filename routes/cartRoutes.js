const express = require('express');
const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
} = require('../controllers/cartController');
const { authenticateUser } = require('../middleware/auth');

const router = express.Router();

// All protected
router.use(authenticateUser);

router.get('/items', getCart);
router.post('/add', addToCart);
router.put('/items/:itemId', updateCartItem);
router.delete('/items/:itemId', removeFromCart);

module.exports = router;