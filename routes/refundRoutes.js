const express = require('express');
const router = express.Router();
const {authenticateAdmin} = require('../middleware/admin')
const {authenticateUser} = require('../middleware/auth')
const {handleCashfreeRefundWebhook,getRefundsByUser} = require('../controllers/adminRefunController')

// Webhook endpoint for Cashfree refunds
router.post('/webhook', handleCashfreeRefundWebhook);

// List all refunds (admin)
// router.get('/all', authenticateAdmin,getAllRefunds);

// List refunds for logged-in user
router.get('/my', authenticateUser, getRefundsByUser);

module.exports = router;