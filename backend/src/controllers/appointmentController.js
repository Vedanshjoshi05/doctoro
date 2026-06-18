const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Payment = require('../models/Payment');
const { ApiError, sendSuccess, sendPaginated } = require('../utils/ApiError');
const { cacheDelPattern } = require('../config/redis');
const emailService = require('../services/emailService');
const { addEmailJob } = require('../jobs/queueManager');

// @route POST /api/appointments
const bookAppointment = async (req, res) => {
  const { doctorId, date, timeSlot, type, symptoms } = req.body;

  const doctor = await Doctor.findById(doctorId).populate('user', 'name email');
  if (!doctor) throw ApiError.notFound('Doctor not found');
  if (!doctor.isApproved || !doctor.isAvailable) throw ApiError.badRequest('Doctor not available');

  // Check slot not already taken
  const slotTaken = await Appointment.findOne({
    doctor: doctorId,
    date: new Date(date),
    timeSlot,
    status: { $in: ['pending', 'confirmed'] },
  });
  if (slotTaken) throw ApiError.conflict('This slot is already booked');

  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor: doctorId,
    date: new Date(date),
    timeSlot,
    type: type || 'in-person',
    symptoms,
    fees: doctor.fees,
    status: 'pending',
  });

  await appointment.populate([
    { path: 'patient', select: 'name email phone' },
    { path: 'doctor', populate: { path: 'user', select: 'name email' } },
  ]);

  // Queue reminder email
  await addEmailJob('appointmentBooked', {
    patientEmail: req.user.email,
    patientName: req.user.name,
    doctorName: doctor.user.name,
    date, timeSlot, fees: doctor.fees,
  });

  await cacheDelPattern(`appointments:${req.user._id}:*`);

  sendSuccess(res, { appointment }, 'Appointment booked successfully', 201);
};

// @route GET /api/appointments/my
const getMyAppointments = async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = { patient: req.user._id };
  if (status) query.status = status;

  const skip = (page - 1) * limit;
  const [appointments, total] = await Promise.all([
    Appointment.find(query)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name avatar' } })
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Appointment.countDocuments(query),
  ]);

  sendPaginated(res, appointments, { total, page: Number(page), pages: Math.ceil(total / limit), limit: Number(limit) });
};

// @route GET /api/appointments/:id
const getAppointmentById = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('patient', 'name email phone avatar')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email avatar' } })
    .populate('payment');

  if (!appointment) throw ApiError.notFound('Appointment not found');

  const isOwner = appointment.patient._id.toString() === req.user._id.toString();
  const isDoctor = req.user.role === 'doctor';
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isDoctor && !isAdmin) throw ApiError.forbidden('Access denied');

  sendSuccess(res, { appointment });
};

// @route PATCH /api/appointments/:id/cancel
const cancelAppointment = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('patient', 'name email')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } });

  if (!appointment) throw ApiError.notFound('Appointment not found');

  const isOwner = appointment.patient._id.toString() === req.user._id.toString();
  const isDoctor = req.user.role === 'doctor';
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isDoctor && !isAdmin) throw ApiError.forbidden('Access denied');

  if (['cancelled', 'completed'].includes(appointment.status))
    throw ApiError.badRequest(`Cannot cancel a ${appointment.status} appointment`);

  appointment.status = 'cancelled';
  appointment.cancellationReason = req.body.reason || 'No reason provided';
  appointment.cancelledBy = req.user.role;
  await appointment.save();

  // Trigger refund if paid
  if (appointment.isPaid && appointment.payment) {
    await addEmailJob('appointmentCancelled', {
      patientEmail: appointment.patient.email,
      patientName: appointment.patient.name,
      doctorName: appointment.doctor.user.name,
      date: appointment.date,
      reason: appointment.cancellationReason,
    });
  }

  await cacheDelPattern(`appointments:${appointment.patient._id}:*`);
  sendSuccess(res, { appointment }, 'Appointment cancelled');
};

// @route PATCH /api/appointments/:id/reschedule
const rescheduleAppointment = async (req, res) => {
  const { date, timeSlot } = req.body;
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw ApiError.notFound('Appointment not found');
  if (appointment.patient.toString() !== req.user._id.toString()) throw ApiError.forbidden();

  if (!['pending', 'confirmed'].includes(appointment.status))
    throw ApiError.badRequest('Cannot reschedule this appointment');

  const conflict = await Appointment.findOne({
    doctor: appointment.doctor,
    date: new Date(date),
    timeSlot,
    status: { $in: ['pending', 'confirmed'] },
    _id: { $ne: appointment._id },
  });
  if (conflict) throw ApiError.conflict('Slot already taken');

  appointment.date = new Date(date);
  appointment.timeSlot = timeSlot;
  appointment.status = 'pending';
  await appointment.save();

  sendSuccess(res, { appointment }, 'Appointment rescheduled');
};

// @route PATCH /api/appointments/:id/complete  (doctor only)
const completeAppointment = async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) throw ApiError.forbidden();

  const appointment = await Appointment.findOne({ _id: req.params.id, doctor: doctor._id });
  if (!appointment) throw ApiError.notFound('Appointment not found');

  appointment.status = 'completed';
  appointment.notes = req.body.notes || '';
  appointment.prescription = req.body.prescription || '';
  if (req.body.followUp) appointment.followUp = new Date(req.body.followUp);
  await appointment.save();

  doctor.totalAppointments += 1;
  if (appointment.isPaid) doctor.totalEarnings += appointment.fees;
  await doctor.save();

  sendSuccess(res, { appointment }, 'Appointment marked complete');
};

// @route GET /api/appointments/doctor  (doctor dashboard appointments)
const getDoctorAppointments = async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) throw ApiError.notFound('Doctor profile not found');

  const { status, date, page = 1, limit = 10 } = req.query;
  const query = { doctor: doctor._id };
  if (status) query.status = status;
  if (date) {
    const d = new Date(date);
    query.date = { $gte: d, $lt: new Date(d.getTime() + 86400000) };
  }

  const skip = (page - 1) * limit;
  const [appointments, total] = await Promise.all([
    Appointment.find(query)
      .populate('patient', 'name email phone avatar gender dateOfBirth bloodGroup')
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Appointment.countDocuments(query),
  ]);

  sendPaginated(res, appointments, { total, page: Number(page), pages: Math.ceil(total / limit), limit: Number(limit) });
};

module.exports = { bookAppointment, getMyAppointments, getAppointmentById, cancelAppointment, rescheduleAppointment, completeAppointment, getDoctorAppointments };
