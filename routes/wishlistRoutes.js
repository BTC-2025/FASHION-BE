const express = require('express');
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} = require('../controllers/wishlistController');
const { authenticateUser } = require('../middleware/auth');

const router = express.Router();

// All protected
router.use(authenticateUser);

router.get('/items', getWishlist);
router.post('/add', addToWishlist);
router.delete('/items/:itemId', removeFromWishlist);

module.exports = router;