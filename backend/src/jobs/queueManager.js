const { Queue, Worker } = require('bullmq');
const { getRedis } = require('../config/redis');
const emailService = require('../services/emailService');
const logger = require('../utils/logger');

let emailQueue = null;

const getRedisConnection = () => {
  const url = new URL(process.env.REDIS_URL || 'redis://localhost:6379');
  return {
    host: url.hostname,
    port: parseInt(url.port) || 6379,
    ...(url.password ? { password: url.password } : {}),
    ...(url.protocol === 'rediss:' ? { tls: {} } : {}),
  };
};

const initQueues = async () => {
  const redis = getRedis();
  if (!redis) {
    logger.warn('Redis unavailable — BullMQ queues disabled, emails will send directly');
    return;
  }

  const connection = getRedisConnection();
  emailQueue = new Queue('emails', { connection });

  const emailWorker = new Worker(
    'emails',
    async (job) => {
      const { type, data } = job.data;
      switch (type) {
        case 'welcome':              await emailService.sendWelcomeEmail(data); break;
        case 'passwordReset':        await emailService.sendPasswordResetEmail(data); break;
        case 'appointmentBooked':    await emailService.sendAppointmentConfirmation(data); break;
        case 'appointmentCancelled': await emailService.sendAppointmentCancellation(data); break;
        default: logger.warn(`Unknown email job type: ${type}`);
      }
    },
    { connection, concurrency: 5 }
  );

  emailWorker.on('completed', (job) => logger.info(`Email job ${job.id} completed`));
  emailWorker.on('failed', (job, err) => logger.error(`Email job ${job?.id} failed:`, err.message));

  logger.info('✅ BullMQ queues initialized');
};

const addEmailJob = async (type, data, opts = {}) => {
  if (!emailQueue) {
    // Graceful fallback: send synchronously when Redis is unavailable
    try {
      switch (type) {
        case 'welcome':              await emailService.sendWelcomeEmail(data); break;
        case 'passwordReset':        await emailService.sendPasswordResetEmail(data); break;
        case 'appointmentBooked':    await emailService.sendAppointmentConfirmation(data); break;
        case 'appointmentCancelled': await emailService.sendAppointmentCancellation(data); break;
      }
    } catch (err) {
      logger.error(`Direct email send failed (${type}):`, err.message);
    }
    return;
  }

  await emailQueue.add(type, { type, data }, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: 100,
    removeOnFail: 50,
    ...opts,
  });
};

module.exports = { initQueues, addEmailJob };
