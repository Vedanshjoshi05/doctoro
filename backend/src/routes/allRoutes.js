const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadProfile } = require('../config/cloudinary');
const { bookAppointmentValidator, rescheduleValidator } = require('../validators/appointmentValidator');
const { updateDoctorValidator, reviewValidator } = require('../validators/doctorValidator');

// ── User Routes ──────────────────────────────────────────────────────────────
const userRouter = express.Router();
const { getProfile, updateProfile, uploadAvatar, changePassword } = require('../controllers/userController');

userRouter.get('/profile',          protect, getProfile);
userRouter.put('/profile',          protect, updateProfile);
userRouter.post('/avatar',          protect, uploadProfile.single('avatar'), uploadAvatar);
userRouter.put('/change-password',  protect, changePassword);

// ── Doctor Routes ────────────────────────────────────────────────────────────
const doctorRouter = express.Router();
const { getDoctors, getDoctorById, getAvailableSlots, updateDoctorProfile, addReview, getDoctorDashboard } = require('../controllers/doctorController');

doctorRouter.get('/',           getDoctors);
doctorRouter.get('/dashboard',  protect, authorize('doctor'), getDoctorDashboard);
doctorRouter.get('/:id',        getDoctorById);
doctorRouter.get('/:id/slots',  getAvailableSlots);
doctorRouter.put('/profile',    protect, authorize('doctor'), updateDoctorValidator, validate, updateDoctorProfile);
doctorRouter.post('/:id/reviews', protect, authorize('patient'), reviewValidator, validate, addReview);

// ── Appointment Routes ───────────────────────────────────────────────────────
const appointmentRouter = express.Router();
const { bookAppointment, getMyAppointments, getAppointmentById, cancelAppointment, rescheduleAppointment, completeAppointment, getDoctorAppointments } = require('../controllers/appointmentController');

appointmentRouter.post('/',               protect, authorize('patient'), bookAppointmentValidator, validate, bookAppointment);
appointmentRouter.get('/my',              protect, getMyAppointments);
appointmentRouter.get('/doctor',          protect, authorize('doctor'), getDoctorAppointments);
appointmentRouter.get('/:id',             protect, getAppointmentById);
appointmentRouter.patch('/:id/cancel',    protect, cancelAppointment);
appointmentRouter.patch('/:id/reschedule',protect, authorize('patient'), rescheduleValidator, validate, rescheduleAppointment);
appointmentRouter.patch('/:id/complete',  protect, authorize('doctor'), completeAppointment);

// ── Payment Routes ───────────────────────────────────────────────────────────
const paymentRouter = express.Router();
const { createOrder, verifyPayment, initiateRefund, getPaymentHistory } = require('../controllers/paymentController');

paymentRouter.post('/create-order',      protect, createOrder);
paymentRouter.post('/verify',            protect, verifyPayment);
paymentRouter.post('/refund/:paymentId', protect, initiateRefund);
paymentRouter.get('/history',            protect, getPaymentHistory);

// ── Admin Routes ─────────────────────────────────────────────────────────────
const adminRouter = express.Router();
const { getAdminDashboard, getAllUsers, toggleUserStatus, getPendingDoctors, approveDoctor, getAllAppointments, deleteDoctor } = require('../controllers/adminController');

adminRouter.use(protect, authorize('admin'));
adminRouter.get('/dashboard',           getAdminDashboard);
adminRouter.get('/users',               getAllUsers);
adminRouter.patch('/users/:id/toggle',  toggleUserStatus);
adminRouter.get('/doctors/pending',     getPendingDoctors);
adminRouter.patch('/doctors/:id/approve', approveDoctor);
adminRouter.delete('/doctors/:id',      deleteDoctor);
adminRouter.get('/appointments',        getAllAppointments);

// ── AI Routes ────────────────────────────────────────────────────────────────
const aiRouter = express.Router();
const { symptomChecker, recommendDoctors, analyzeReport, appointmentChatbot, explainPrescription, getHealthInsights } = require('../controllers/aiController');

aiRouter.post('/symptom-checker',     protect, symptomChecker);
aiRouter.post('/recommend-doctors',   protect, recommendDoctors);
aiRouter.post('/analyze-report',      protect, analyzeReport);
aiRouter.post('/chatbot',             protect, appointmentChatbot);
aiRouter.post('/explain-prescription',protect, explainPrescription);
aiRouter.get('/health-insights',      protect, getHealthInsights);

module.exports = { userRouter, doctorRouter, appointmentRouter, paymentRouter, adminRouter, aiRouter };
