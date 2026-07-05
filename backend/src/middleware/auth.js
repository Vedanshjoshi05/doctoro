const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ApiError } = require('../utils/ApiError');
const { cacheGet, cacheSet } = require('../config/redis');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) throw ApiError.unauthorized('No token provided');

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Try Redis cache first
    const cacheKey = `user:${decoded.id}`;
    let user = await cacheGet(cacheKey);

    if (!user) {
      user = await User.findById(decoded.id).select('-password -refreshToken');
      if (!user) throw ApiError.unauthorized('User not found');
      await cacheSet(cacheKey, user, 300); // cache 5 min
    }

    if (!user.isActive) throw ApiError.unauthorized('Account is deactivated');

    req.user = user;
    next();
  } catch (err) {
  console.log("JWT ERROR:", err.message);

  if (err.name === 'JsonWebTokenError') throw ApiError.unauthorized('Invalid token');
  if (err.name === 'TokenExpiredError') throw ApiError.unauthorized('Token expired');

  throw err;
}
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw ApiError.forbidden(`Role '${req.user.role}' is not allowed`);
  next();
};

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '15m',
  });
  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
  });
  return { accessToken, refreshToken };
};

module.exports = { protect, authorize, generateTokens };
