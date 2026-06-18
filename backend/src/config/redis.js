const Redis = require('ioredis');
const logger = require('../utils/logger');

let redisClient = null;

const connectRedis = async () => {
  try {
    redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => Math.min(times * 50, 2000),
      lazyConnect: true,
    });

    await redisClient.connect();
    logger.info('✅ Redis Connected');

    redisClient.on('error', (err) => logger.error('Redis error:', err.message));
    redisClient.on('reconnecting', () => logger.warn('Redis reconnecting...'));
  } catch (err) {
    logger.warn('⚠️  Redis unavailable — caching disabled:', err.message);
    redisClient = null; // graceful degradation
  }
};

const getRedis = () => redisClient;

const cacheGet = async (key) => {
  if (!redisClient) return null;
  try {
    const val = await redisClient.get(key);
    return val ? JSON.parse(val) : null;
  } catch { return null; }
};

const cacheSet = async (key, data, ttlSeconds = 300) => {
  if (!redisClient) return;
  try { await redisClient.setex(key, ttlSeconds, JSON.stringify(data)); } catch {}
};

const cacheDel = async (key) => {
  if (!redisClient) return;
  try { await redisClient.del(key); } catch {}
};

const cacheDelPattern = async (pattern) => {
  if (!redisClient) return;
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length) await redisClient.del(...keys);
  } catch {}
};

module.exports = { connectRedis, getRedis, cacheGet, cacheSet, cacheDel, cacheDelPattern };
