const express = require('express');
const { register, login, forgotPasswordRequestOtp, verifyOtp, resetPassword } = require('../controllers/userController');
const {
  addSizeProfile,
  getSizeProfiles,
  updateSizeProfile,
  deleteSizeProfile,
} = require('../controllers/sizeController');
const { authenticateUser } = require('../middleware/auth');
const { route } = require('./userRoutes');

const router = express.Router();

// Public routes: Register and Login
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPasswordRequestOtp);
router.post('/verify-otp',verifyOtp);
router.post('/reset-password',resetPassword)

// Protected routes: Size management (requires auth)
router.use(authenticateUser);
router.post('/sizes', addSizeProfile);
router.get('/get/sizes/:id', getSizeProfiles);
router.put('/sizes/:id', updateSizeProfile);
router.delete('/sizes/:id', deleteSizeProfile);

module.exports = router;