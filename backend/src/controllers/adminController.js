const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Payment = require('../models/Payment');
const { ApiError, sendSuccess, sendPaginated } = require('../utils/ApiError');
const { cacheDelPattern } = require('../config/redis');

// @route GET /api/admin/dashboard
const getAdminDashboard = async (req, res) => {
  const today = new Date(); today.setHours(0,0,0,0);
  const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [
    totalUsers, totalDoctors, totalAppointments, totalRevenue,
    todayAppointments, monthlyRevenue, pendingDoctors,
    recentAppointments, appointmentsByStatus
  ] = await Promise.all([
    User.countDocuments({ role: 'patient' }),
    Doctor.countDocuments({ isApproved: true }),
    Appointment.countDocuments(),
    Payment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Appointment.countDocuments({ date: { $gte: today }, status: { $in: ['confirmed','pending'] } }),
    Payment.aggregate([{ $match: { status: 'paid', createdAt: { $gte: thisMonth } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Doctor.countDocuments({ isApproved: false }),
    Appointment.find().populate('patient','name avatar').populate({path:'doctor',populate:{path:'user',select:'name'}}).sort({createdAt:-1}).limit(10),
    Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
  ]);

  // Monthly revenue trend (last 6 months)
  const sixMonthsAgo = new Date(); sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const revenueTrend = await Payment.aggregate([
    { $match: { status: 'paid', createdAt: { $gte: sixMonthsAgo } } },
    { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, revenue: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  sendSuccess(res, {
    stats: {
      totalUsers, totalDoctors, totalAppointments,
      totalRevenue: (totalRevenue[0]?.total || 0) / 100,
      todayAppointments,
      monthlyRevenue: (monthlyRevenue[0]?.total || 0) / 100,
      pendingDoctors,
    },
    appointmentsByStatus,
    recentAppointments,
    revenueTrend,
  });
};

// @route GET /api/admin/users
const getAllUsers = async (req, res) => {
  const { role, page = 1, limit = 20, search } = req.query;
  const query = {};
  if (role) query.role = role;
  if (search) query.name = new RegExp(search, 'i');

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(query),
  ]);

  sendPaginated(res, users, { total, page: Number(page), pages: Math.ceil(total / limit), limit: Number(limit) });
};

// @route PATCH /api/admin/users/:id/toggle
const toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  user.isActive = !user.isActive;
  await user.save();
  await cacheDelPattern(`user:${user._id}`);
  sendSuccess(res, { user }, `User ${user.isActive ? 'activated' : 'deactivated'}`);
};

// @route GET /api/admin/doctors/pending
const getPendingDoctors = async (req, res) => {
  const doctors = await Doctor.find({ isApproved: false }).populate('user', 'name email avatar createdAt');
  sendSuccess(res, { doctors });
};

// @route PATCH /api/admin/doctors/:id/approve
const approveDoctor = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate('user', 'name email');
  if (!doctor) throw ApiError.notFound('Doctor not found');
  doctor.isApproved = req.body.approve !== false;
  await doctor.save();
  await cacheDelPattern('doctors:*');
  sendSuccess(res, { doctor }, `Doctor ${doctor.isApproved ? 'approved' : 'rejected'}`);
};

// @route GET /api/admin/appointments
const getAllAppointments = async (req, res) => {
  const { status, page = 1, limit = 20, date } = req.query;
  const query = {};
  if (status) query.status = status;
  if (date) { const d = new Date(date); query.date = { $gte: d, $lt: new Date(d.getTime() + 86400000) }; }

  const skip = (page - 1) * limit;
  const [appointments, total] = await Promise.all([
    Appointment.find(query)
      .populate('patient','name email')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } })
      .sort({ date: -1 }).skip(skip).limit(Number(limit)),
    Appointment.countDocuments(query),
  ]);

  sendPaginated(res, appointments, { total, page: Number(page), pages: Math.ceil(total / limit), limit: Number(limit) });
};

// @route DELETE /api/admin/doctors/:id
const deleteDoctor = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) throw ApiError.notFound('Doctor not found');
  await User.findByIdAndUpdate(doctor.user, { isActive: false });
  await doctor.deleteOne();
  await cacheDelPattern('doctors:*');
  sendSuccess(res, {}, 'Doctor removed');
};

module.exports = { getAdminDashboard, getAllUsers, toggleUserStatus, getPendingDoctors, approveDoctor, getAllAppointments, deleteDoctor };
