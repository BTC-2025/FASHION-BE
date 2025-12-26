const express = require('express')
const router = express.Router()
const {createComplaint , complaintbyUserId} = require('../controllers/complaintController')
const { authenticateUser } = require('../middleware/auth')


router.post('/create',authenticateUser,createComplaint)
router.get('/complaint/:userId',authenticateUser,complaintbyUserId)

module.exports = router