const logger = require('../utils/logger');

const REQUIRED_VARS = [
  'MONGO_URI',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'OPENROUTER_API_KEY',
];

const PRODUCTION_REQUIRED = [
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET',
  'CLIENT_URL',
];

const validateEnv = () => {
  const missing = [];

  REQUIRED_VARS.forEach((key) => {
    if (!process.env[key]) missing.push(key);
  });

  if (process.env.NODE_ENV === 'production') {
    PRODUCTION_REQUIRED.forEach((key) => {
      if (!process.env[key]) missing.push(key);
    });
  }

  if (missing.length > 0) {
    logger.error(`❌ Missing required environment variables:\n  ${missing.join('\n  ')}`);
    logger.error('Please check your .env file against .env.example');
    process.exit(1);
  }

  // Warn about weak secrets
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    logger.warn('⚠️  JWT_SECRET is too short. Use at least 32 random characters.');
  }

  logger.info('✅ Environment variables validated');
};

module.exports = validateEnv;
