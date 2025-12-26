const express = require('express');
const { adminRegister, adminLogin } = require('../controllers/adminController');  // Renamed
const { addProducts,addProduct, updateProduct, deleteProduct } = require('../controllers/adminProductController');
const {getAllOrders, updateOrderStatus} = require('../controllers/adminOrderController')
const { authenticateAdmin } = require('../middleware/admin');
const {getAllReturnRequests, approveReturnRequest, getReturnById} = require('../controllers/adminReturnController');
const { getAllRefunds, markRefundProcessed } = require('../controllers/adminRefunController');
const { processComplaint } = require('../controllers/adminComplaintController');

const router = express.Router();

// Public: Admin register/login (keep these protected in prod if needed)
router.post('/register', adminRegister);
router.post('/login', adminLogin);

// Protected: Add product
router.post('/products', authenticateAdmin, addProduct)
router.post('/products/bulk', authenticateAdmin, addProducts);
router.put('/products/:productId',authenticateAdmin,updateProduct)
router.delete('/products/:productId',authenticateAdmin, deleteProduct)

//Protected:Get all orders
router.get('/all-orders',authenticateAdmin,getAllOrders)
router.put('/update-order/:orderId',authenticateAdmin,updateOrderStatus)

//Protected: Get all return requests
router.get('/return/all',authenticateAdmin,getAllReturnRequests)
router.get('/return/:requestId',authenticateAdmin,getReturnById)
router.patch('/return/:requestId',authenticateAdmin, approveReturnRequest)

//Protected: Refund
router.get('/refunds/all',authenticateAdmin,getAllRefunds)
router.patch('/refunds/:refundId/process',authenticateAdmin,markRefundProcessed)

//Protected: Complaint management
router.post('/complaint/process/:complaintId', authenticateAdmin, processComplaint)

module.exports = router;