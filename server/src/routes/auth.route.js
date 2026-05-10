const express = require('express');
const router  = express.Router();

const { protect } = require('../middleware/authMiddleware');
const {
  register,
  verifyOTP,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  forgotOTP,
  resendOTP,
} = require('../controllers/authController');

// Public routes
router.post('/register',        register);
router.post('/verify-otp',      verifyOTP);
router.post('/login',           login);
router.post('/refresh',         refresh);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password',  resetPassword);
router.post('/forgot-otp',      forgotOTP);
router.post('/resend-otp',      resendOTP);

// Protected routes
router.post('/logout', protect, logout);

module.exports = router;