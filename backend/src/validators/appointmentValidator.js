const { body, query } = require('express-validator');

const bookAppointmentValidator = [
  body('doctorId').notEmpty().isMongoId().withMessage('Valid doctor ID required'),
  body('date').notEmpty().isISO8601().withMessage('Valid date required'),
  body('timeSlot').notEmpty().withMessage('Time slot is required'),
  body('type').optional().isIn(['in-person', 'video', 'phone']).withMessage('Invalid appointment type'),
  body('symptoms').optional().isLength({ max: 1000 }).withMessage('Symptoms too long'),
];

const rescheduleValidator = [
  body('date').notEmpty().isISO8601().withMessage('Valid date required'),
  body('timeSlot').notEmpty().withMessage('Time slot is required'),
];

module.exports = { bookAppointmentValidator, rescheduleValidator };
