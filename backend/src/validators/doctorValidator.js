const { body } = require('express-validator');

const updateDoctorValidator = [
  body('speciality').optional().notEmpty().withMessage('Speciality cannot be empty'),
  body('experience').optional().isInt({ min: 0 }).withMessage('Experience must be a non-negative number'),
  body('fees').optional().isInt({ min: 0 }).withMessage('Fees must be a non-negative number'),
  body('about').optional().isLength({ max: 1000 }).withMessage('About max 1000 characters'),
];

const reviewValidator = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().isLength({ max: 500 }).withMessage('Comment max 500 characters'),
];

module.exports = { updateDoctorValidator, reviewValidator };
