const User = require('../models/User');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../services/jwtService');
const { sendOTP } = require('../services/emailService');
const { AppError } = require('../middleware/errorHandler');

// ── Helpers ────────────────────────────────────────────────────────────────────
const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// ── POST /api/auth/register ────────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });

    // ✅ Already verified → block with 409
    if (existing && existing.isVerified) {
      return next(new AppError('Email already registered', 409));
    }

    // ✅ Exists but never verified → delete stale record and let them re-register
    if (existing && !existing.isVerified) {
      await User.deleteOne({ email });
    }

    const otp = generateOTP();

    const user = await User.create({
      name,
      email,
      password,
      otp: {
        code:      otp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    // ✅ Surface email errors clearly in server logs
    try {
      await sendOTP(email, otp);
      console.log(`✅ OTP email sent to ${email}`);
    } catch (emailErr) {
      console.error('❌ Email send failed:', emailErr.message);
      // Still return success — user was created. They can use Resend OTP.
    }

    res.status(201).json({
      success: true,
      message: 'Registration successful. Check your email for the 6-digit OTP.',
      userId:  user._id,
    });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/verify-otp ──────────────────────────────────────────────────
const verifyOTP = async (req, res, next) => {
  try {
    const { userId, otp } = req.body;

    const user = await User.findById(userId);
    if (!user) return next(new AppError('User not found', 404));

    if (!user.otp?.code || user.otp.code !== otp)
      return next(new AppError('Invalid OTP', 400));

    if (user.otp.expiresAt < new Date())
      return next(new AppError('OTP has expired. Please request a new one.', 400));

    user.isVerified = true;
    user.otp        = undefined;
    user.status     = 'online';

    const accessToken  = signAccessToken({ id: user._id });
    const refreshToken = signRefreshToken({ id: user._id });
    user.refreshTokens.push(refreshToken);

    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      accessToken,
      refreshToken,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/login ───────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password)))
      return next(new AppError('Invalid email or password', 401));

    if (!user.isVerified)
      return next(new AppError('Please verify your email before logging in', 403));

    const accessToken  = signAccessToken({ id: user._id });
    const refreshToken = signRefreshToken({ id: user._id });

    user.refreshTokens.push(refreshToken);
    if (user.refreshTokens.length > 5) user.refreshTokens.shift();
    user.status = 'online';

    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      accessToken,
      refreshToken,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/refresh ─────────────────────────────────────────────────────
const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return next(new AppError('Refresh token required', 400));

    const decoded = verifyRefreshToken(refreshToken);
    const user    = await User.findById(decoded.id);

    if (!user || !user.refreshTokens.includes(refreshToken))
      return next(new AppError('Invalid refresh token', 401));

    const accessToken = signAccessToken({ id: user._id });
    res.json({ success: true, accessToken });
  } catch {
    next(new AppError('Invalid refresh token', 401));
  }
};

// ── POST /api/auth/logout ──────────────────────────────────────────────────────
const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    req.user.refreshTokens = req.user.refreshTokens.filter(
      (t) => t !== refreshToken
    );
    req.user.status = 'offline';

    await req.user.save({ validateBeforeSave: false });

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/forgot-password ────────────────────────────────────────────
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.json({
        success: true,
        message: 'If that email exists, an OTP was sent.',
      });
    }

    const otp = generateOTP();
    user.otp  = { code: otp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) };
    await user.save({ validateBeforeSave: false });

    try {
      await sendOTP(email, otp);
      console.log(`✅ Password reset OTP sent to ${email}`);
    } catch (emailErr) {
      console.error('❌ Email send failed:', emailErr.message);
    }

    res.json({
      success: true,
      message: 'OTP sent to your email',
      userId:  user._id,
    });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/reset-password ─────────────────────────────────────────────
const resetPassword = async (req, res, next) => {
  try {
    const { userId, otp, newPassword } = req.body;
    const user = await User.findById(userId);

    if (
      !user           ||
      !user.otp?.code ||
      user.otp.code !== otp ||
      user.otp.expiresAt < new Date()
    ) {
      return next(new AppError('Invalid or expired OTP', 400));
    }

    user.password      = newPassword;
    user.otp           = undefined;
    user.refreshTokens = [];

    await user.save();

    res.json({
      success: true,
      message: 'Password reset successful. Please login again.',
    });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/forgot-otp ──────────────────────────────────────────────────
const forgotOTP = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user || user.isVerified)
      return next(new AppError('No unverified account found for this email', 404));

    const otp = generateOTP();
    user.otp = { code: otp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) };
    await user.save({ validateBeforeSave: false });

    try {
      await sendOTP(email, otp);
      console.log(`✅ Forgot OTP sent to ${email}`);
    } catch (emailErr) {
      console.error('❌ Email send failed:', emailErr.message);
    }

    res.json({ success: true, userId: user._id });
  } catch (err) {
    next(err);
  }
};

// ── POST /api/auth/resend-otp ──────────────────────────────────────────────────
const resendOTP = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);

    if (!user || user.isVerified)
      return next(new AppError('No unverified account found', 404));

    const otp = generateOTP();
    user.otp = { code: otp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) };
    await user.save({ validateBeforeSave: false });

    try {
      await sendOTP(user.email, otp);
      console.log(`✅ OTP resent to ${user.email}`);
    } catch (emailErr) {
      console.error('❌ Email send failed:', emailErr.message);
    }

    res.json({ success: true, message: 'OTP resent successfully' });
  } catch (err) {
    next(err);
  }
};

// ── Exports ────────────────────────────────────────────────────────────────────
module.exports = {
  register,
  verifyOTP,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  forgotOTP,
  resendOTP,
};