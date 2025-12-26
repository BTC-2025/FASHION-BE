const express = require('express');
const { authenticateUser } = require('../middleware/auth');
const { createOrderFromCart, createOrderBuyNow, handleCashfreeWebhook, getOrderByuserId } = require('../controllers/orderController');

const router = express.Router();

// Protected: Checkout endpoints
router.post('/cart-checkout', authenticateUser,createOrderFromCart);
router.post('/buy-now', authenticateUser,createOrderBuyNow);
router.get('/my-orders',authenticateUser,getOrderByuserId)

// Public: Webhook and return
router.post('/webhook', handleCashfreeWebhook);
router.get('/return', (req, res) => {
  const { sessionId, status } = req.query;
  // Frontend can poll or redirect based on status
  res.json({ sessionId, status, message: status === 'success' ? 'Payment successful - Order created' : 'Payment failed' });
});

module.exports = router;