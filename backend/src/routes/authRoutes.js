const express = require('express');
const router = express.Router();
const { register, login, refreshToken, logout, forgotPassword, resetPassword, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { registerValidator, loginValidator, forgotPasswordValidator, resetPasswordValidator } = require('../validators/authValidator');

router.post('/register', registerValidator, validate, register);
router.post('/login',    loginValidator,    validate, login);
router.post('/refresh',  refreshToken);
router.post('/logout',   protect, logout);
router.post('/forgot-password',       forgotPasswordValidator, validate, forgotPassword);
router.post('/reset-password/:token', resetPasswordValidator,  validate, resetPassword);
router.get('/me', protect, getMe);

module.exports = router;
