const User = require('../models/User');
const { ApiError, sendSuccess } = require('../utils/ApiError');
const { cacheSet, cacheDel } = require('../config/redis');
const { cloudinary } = require('../config/cloudinary');

// @route GET /api/users/profile
const getProfile = async (req, res) => sendSuccess(res, { user: req.user });

// @route PUT /api/users/profile
const updateProfile = async (req, res) => {
  const allowed = ['name', 'phone', 'dateOfBirth', 'gender', 'address', 'bloodGroup', 'allergies', 'medicalHistory'];
  const updates = {};
  allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  await cacheSet(`user:${user._id}`, user, 300);
  sendSuccess(res, { user });
};

// @route POST /api/users/avatar
const uploadAvatar = async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No file uploaded');

  const user = await User.findById(req.user._id);

  // Delete old avatar from cloudinary
  if (user.avatarPublicId) {
    await cloudinary.uploader.destroy(user.avatarPublicId);
  }

  user.avatar = req.file.path;
  user.avatarPublicId = req.file.filename;
  await user.save();
  await cacheSet(`user:${user._id}`, user, 300);

  sendSuccess(res, { avatar: user.avatar });
};

// @route PUT /api/users/change-password
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) throw ApiError.badRequest('Current password is incorrect');
  user.password = newPassword;
  await user.save();
  await cacheDel(`user:${user._id}`);
  sendSuccess(res, {}, 'Password changed successfully');
};

module.exports = { getProfile, updateProfile, uploadAvatar, changePassword };
