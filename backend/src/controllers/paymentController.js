const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { ApiError, sendSuccess } = require('../utils/ApiError');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @route POST /api/payments/create-order
const createOrder = async (req, res) => {
  const { appointmentId } = req.body;

  const appointment = await Appointment.findById(appointmentId)
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });
  if (!appointment) throw ApiError.notFound('Appointment not found');
  if (appointment.patient.toString() !== req.user._id.toString()) throw ApiError.forbidden();
  if (appointment.isPaid) throw ApiError.badRequest('Appointment already paid');

  const amountPaise = appointment.fees * 100;

  const order = await razorpay.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt: `appt_${appointmentId}`,
    notes: {
      appointmentId: appointmentId.toString(),
      patientId: req.user._id.toString(),
      doctorName: appointment.doctor.user.name,
    },
  });

  const payment = await Payment.create({
    appointment: appointmentId,
    patient: req.user._id,
    doctor: appointment.doctor._id,
    razorpayOrderId: order.id,
    amount: amountPaise,
  });

  sendSuccess(res, {
    orderId: order.id,
    amount: amountPaise,
    currency: 'INR',
    paymentId: payment._id,
    keyId: process.env.RAZORPAY_KEY_ID,
  }, 'Order created', 201);
};

// @route POST /api/payments/verify
const verifyPayment = async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, appointmentId } = req.body;

  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body)
    .digest('hex');

  if (expectedSignature !== razorpaySignature) throw ApiError.badRequest('Payment verification failed');

  const payment = await Payment.findOne({ razorpayOrderId });
  if (!payment) throw ApiError.notFound('Payment record not found');

  payment.razorpayPaymentId = razorpayPaymentId;
  payment.razorpaySignature = razorpaySignature;
  payment.status = 'paid';

  const paymentDetails = await razorpay.payments.fetch(razorpayPaymentId);
  payment.method = paymentDetails.method;
  await payment.save();

  await Appointment.findByIdAndUpdate(appointmentId, { isPaid: true, payment: payment._id, status: 'confirmed' });

  sendSuccess(res, { payment }, 'Payment verified successfully');
};

// @route POST /api/payments/refund/:paymentId
const initiateRefund = async (req, res) => {
  const payment = await Payment.findById(req.params.paymentId);
  if (!payment) throw ApiError.notFound('Payment not found');
  if (payment.patient.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    throw ApiError.forbidden();
  if (payment.status !== 'paid') throw ApiError.badRequest('Cannot refund this payment');

  const refundAmount = req.body.amount ? req.body.amount * 100 : payment.amount;

  const refund = await razorpay.payments.refund(payment.razorpayPaymentId, {
    amount: refundAmount,
    notes: { reason: req.body.reason || 'Appointment cancelled' },
  });

  payment.status = refundAmount === payment.amount ? 'refunded' : 'partially_refunded';
  payment.refundId = refund.id;
  payment.refundAmount = refundAmount / 100;
  payment.refundReason = req.body.reason;
  payment.refundedAt = new Date();
  await payment.save();

  sendSuccess(res, { refund, payment }, 'Refund initiated');
};

// @route GET /api/payments/history
const getPaymentHistory = async (req, res) => {
  const payments = await Payment.find({ patient: req.user._id })
    .populate('appointment', 'date timeSlot status')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name avatar' } })
    .sort({ createdAt: -1 })
    .limit(50);

  sendSuccess(res, { payments });
};

module.exports = { createOrder, verifyPayment, initiateRefund, getPaymentHistory };
