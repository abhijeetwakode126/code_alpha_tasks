const { verifyAccessToken } = require('../services/jwtService');
const User = require('../models/User');

/**
 * protect — verifies the Bearer JWT on every protected route.
 * Attaches the full user document to req.user.
 */
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      return res
        .status(401)
        .json({ success: false, message: 'No token provided' });
    }

    const token = header.split(' ')[1];
    const decoded = verifyAccessToken(token);

    const user = await User.findById(decoded.id).select(
      '-password -refreshTokens -otp'
    );

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ success: false, message: 'Invalid or expired token' });
  }
};

module.exports = { protect };