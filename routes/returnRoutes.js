const express = require('express')
const {authenticateUser} = require('../middleware/auth')
const {requestReturn, getReturnByUserId,getReturnById} = require('../controllers/returnController')

const router = express.Router()

router.post('/request', authenticateUser,requestReturn)
router.get('/:userId',authenticateUser,getReturnByUserId)
router.get('/returns/:requestId',authenticateUser,getReturnById)

module.exports = router