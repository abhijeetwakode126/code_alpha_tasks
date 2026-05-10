const express = require('express');
const router  = express.Router();

const { protect } = require('../middleware/authMiddleware');
const upload   = require('../middleware/upload');
const {
  getMe,
  updateMe,
  changePassword,
} = require('../controllers/userController');

// All user routes require authentication
router.use(protect);

// Get current user profile
router.get('/me', getMe);

// Update name and/or avatar image (avatar is optional file upload)
router.patch('/me', upload.single('avatar'), updateMe);

// Change password
router.patch('/me/password', changePassword);

module.exports = router;