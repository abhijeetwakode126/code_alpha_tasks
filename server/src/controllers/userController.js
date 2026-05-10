const User = require('../models/User');
const {
  uploadToCloudinary,
  deleteFromCloudinary,
} = require('../services/cloudinaryService');
const { AppError } = require('../middleware/errorHandler');

// ── GET /api/users/me ──────────────────────────────────────────────────────────
// Return the currently authenticated user's public profile
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user.toSafeObject() });
};

// ── PATCH /api/users/me ────────────────────────────────────────────────────────
// Update name and/or avatar image
const updateMe = async (req, res, next) => {
  try {
    const { name } = req.body;
    const updates  = {};

    if (name) updates.name = name;

    // If a new avatar image was uploaded, replace the old one on Cloudinary
    if (req.file) {
      if (req.user.avatarPublicId) {
        await deleteFromCloudinary(req.user.avatarPublicId, 'image').catch(
          () => {}
        );
      }

      const result = await uploadToCloudinary(req.file.buffer, {
        folder:       'syncspace/avatars',
        resourceType: 'image',
        transformation: [
          { width: 200, height: 200, crop: 'fill', gravity: 'face' },
        ],
      });

      updates.avatar         = result.secure_url;
      updates.avatarPublicId = result.public_id;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new:             true,
      runValidators:   true,
    });

    res.json({ success: true, user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
};

// ── PATCH /api/users/me/password ──────────────────────────────────────────────
// Change password — requires the current password for verification
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Fetch user with password field (hidden by default via select: false)
    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return next(new AppError('Current password is incorrect', 401));
    }

    user.password      = newPassword;
    user.refreshTokens = []; // Invalidate all existing sessions
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully. Please login again.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMe, updateMe, changePassword };