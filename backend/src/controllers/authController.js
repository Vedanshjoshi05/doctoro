const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { generateTokens } = require('../middleware/auth');
const { ApiError, sendSuccess } = require('../utils/ApiError');
const { cacheSet, cacheDel } = require('../config/redis');
const { addEmailJob } = require('../jobs/queueManager');

// @route POST /api/auth/register
const register = async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  const exists = await User.findOne({ email });
  if (exists) throw ApiError.conflict('Email already registered');

  const allowedRoles = ['patient', 'doctor'];
  const userRole = allowedRoles.includes(role) ? role : 'patient';

  const user = await User.create({ name, email, password, phone, role: userRole });

  if (userRole === 'doctor') {
    await Doctor.create({ user: user._id, speciality: 'General', experience: 0, fees: 0 });
  }

  const { accessToken, refreshToken } = generateTokens(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  // Queue welcome email (non-blocking)
  await addEmailJob('welcome', { name: user.name, email: user.email });

  sendSuccess(res, { user: user.toJSON(), accessToken, refreshToken }, 'Registration successful', 201);
};

// @route POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user || !(await user.matchPassword(password))) throw ApiError.unauthorized('Invalid credentials');
  if (!user.isActive) throw ApiError.unauthorized('Account deactivated. Contact support.');

  const { accessToken, refreshToken } = generateTokens(user._id);
  user.refreshToken = refreshToken;
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  await cacheSet(`user:${user._id}`, user.toJSON(), 300);
  sendSuccess(res, { user: user.toJSON(), accessToken, refreshToken });
};

// @route POST /api/auth/refresh
const refreshToken = async (req, res) => {
  const { refreshToken: token } = req.body;
  if (!token) throw ApiError.unauthorized('Refresh token required');

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== token) throw ApiError.unauthorized('Invalid refresh token');

  const { accessToken, refreshToken: newRefresh } = generateTokens(user._id);
  user.refreshToken = newRefresh;
  await user.save({ validateBeforeSave: false });

  sendSuccess(res, { accessToken, refreshToken: newRefresh });
};

// @route POST /api/auth/logout
const logout = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    user.refreshToken = undefined;
    await user.save({ validateBeforeSave: false });
  }
  await cacheDel(`user:${req.user._id}`);
  sendSuccess(res, {}, 'Logged out successfully');
};

// @route POST /api/auth/forgot-password
// SECURITY: Always returns same message to prevent user enumeration
const forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (user) {
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 min
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    await addEmailJob('passwordReset', { name: user.name, email: user.email, resetUrl });
  }

  // Always return same response (security: don't reveal if email exists)
  sendSuccess(res, {}, 'If that email exists, a reset link has been sent');
};

// @route POST /api/auth/reset-password/:token
const resetPassword = async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });
  if (!user) throw ApiError.badRequest('Reset token is invalid or has expired');

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.refreshToken = undefined; // Invalidate all sessions
  await user.save();

  await cacheDel(`user:${user._id}`);
  sendSuccess(res, {}, 'Password reset successful. Please log in with your new password.');
};

// @route GET /api/auth/me
const getMe = async (req, res) => sendSuccess(res, { user: req.user });

module.exports = { register, login, refreshToken, logout, forgotPassword, resetPassword, getMe };
