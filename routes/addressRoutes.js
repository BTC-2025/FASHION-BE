const express = require('express')
const {addAddress, getUserAddresses, deleteAddress, updateAddress} = require('../controllers/addressController')
const {authenticateUser} = require('../middleware/auth')

const router = express.Router()

router.post('/add',authenticateUser,addAddress)
router.get('/addresses', authenticateUser,getUserAddresses)
router.delete('/delete/:id', authenticateUser,deleteAddress)
router.put('/update/:id', authenticateUser, updateAddress)

module.exports = router