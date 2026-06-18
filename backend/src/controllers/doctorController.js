const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { ApiError, sendSuccess, sendPaginated } = require('../utils/ApiError');
const { cacheGet, cacheSet, cacheDel, cacheDelPattern } = require('../config/redis');
const { cloudinary } = require('../config/cloudinary');

// @route GET /api/doctors
const getDoctors = async (req, res) => {
  const { speciality, city, minRating, maxFee, page = 1, limit = 10, search, sortBy = 'averageRating' } = req.query;

  const cacheKey = `doctors:${JSON.stringify(req.query)}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return sendPaginated(res, cached.data, cached.pagination);

  const query = { isApproved: true, isAvailable: true };
  if (speciality) query.speciality = new RegExp(speciality, 'i');
  if (minRating) query.averageRating = { $gte: Number(minRating) };
  if (maxFee) query.fees = { $lte: Number(maxFee) };

  let doctorQuery = Doctor.find(query).populate('user', 'name avatar email');

  if (search) {
    const users = await User.find({ name: new RegExp(search, 'i'), role: 'doctor' }).select('_id');
    const userIds = users.map((u) => u._id);
    doctorQuery = Doctor.find({ ...query, user: { $in: userIds } }).populate('user', 'name avatar email');
  }

  if (city) {
    doctorQuery = doctorQuery.where('hospitalAddress.city').equals(new RegExp(city, 'i'));
  }

  const sortMap = { averageRating: '-averageRating', fees: 'fees', experience: '-experience' };
  doctorQuery = doctorQuery.sort(sortMap[sortBy] || '-averageRating');

  const skip = (page - 1) * limit;
  const total = await Doctor.countDocuments(query);
  const doctors = await doctorQuery.skip(skip).limit(Number(limit)).select('-reviews');

  const pagination = { total, page: Number(page), pages: Math.ceil(total / limit), limit: Number(limit) };
  await cacheSet(cacheKey, { data: doctors, pagination }, 120);

  sendPaginated(res, doctors, pagination);
};

// @route GET /api/doctors/:id
const getDoctorById = async (req, res) => {
  const doctor = await Doctor.findById(req.params.id)
    .populate('user', 'name avatar email phone gender')
    .populate('reviews.patient', 'name avatar');
  if (!doctor) throw ApiError.notFound('Doctor not found');
  sendSuccess(res, { doctor });
};

// @route GET /api/doctors/:id/slots
const getAvailableSlots = async (req, res) => {
  const { date } = req.query;
  if (!date) throw ApiError.badRequest('Date is required');

  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) throw ApiError.notFound('Doctor not found');

  const requestedDate = new Date(date);
  const dayName = requestedDate.toLocaleDateString('en-US', { weekday: 'long' });

  // Check if date is blocked
  const isUnavailable = doctor.unavailableDates.some(
    (d) => new Date(d).toDateString() === requestedDate.toDateString()
  );
  if (isUnavailable) return sendSuccess(res, { slots: [] });

  // Get the availability for the day
  const daySlot = doctor.availability.find((a) => a.day === dayName && a.isAvailable);
  if (!daySlot) return sendSuccess(res, { slots: [] });

  // Generate time slots
  const slots = [];
  const [startH, startM] = daySlot.startTime.split(':').map(Number);
  const [endH, endM] = daySlot.endTime.split(':').map(Number);
  let current = startH * 60 + startM;
  const end = endH * 60 + endM;

  while (current + daySlot.slotDuration <= end) {
    const sh = String(Math.floor(current / 60)).padStart(2, '0');
    const sm = String(current % 60).padStart(2, '0');
    const eh = String(Math.floor((current + daySlot.slotDuration) / 60)).padStart(2, '0');
    const em = String((current + daySlot.slotDuration) % 60).padStart(2, '0');
    slots.push(`${sh}:${sm} - ${eh}:${em}`);
    current += daySlot.slotDuration;
  }

  // Remove already booked slots
  const booked = await Appointment.find({
    doctor: req.params.id,
    date: { $gte: new Date(date), $lt: new Date(new Date(date).getTime() + 86400000) },
    status: { $in: ['pending', 'confirmed'] },
  }).select('timeSlot');

  const bookedSlots = new Set(booked.map((a) => a.timeSlot));
  const availableSlots = slots.filter((s) => !bookedSlots.has(s));

  sendSuccess(res, { slots: availableSlots, daySlot });
};

// @route PUT /api/doctors/profile
const updateDoctorProfile = async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) throw ApiError.notFound('Doctor profile not found');

  const allowedFields = ['speciality', 'degree', 'experience', 'about', 'fees', 'hospital', 'hospitalAddress', 'availability', 'languages', 'tags'];
  allowedFields.forEach((f) => { if (req.body[f] !== undefined) doctor[f] = req.body[f]; });

  await doctor.save();
  await cacheDelPattern('doctors:*');
  sendSuccess(res, { doctor });
};

// @route POST /api/doctors/:id/reviews
const addReview = async (req, res) => {
  const { rating, comment } = req.body;
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) throw ApiError.notFound('Doctor not found');

  // Check patient has completed appointment
  const appointment = await Appointment.findOne({ patient: req.user._id, doctor: req.params.id, status: 'completed' });
  if (!appointment) throw ApiError.forbidden('You can only review after a completed appointment');

  // Check no duplicate review
  const already = doctor.reviews.find((r) => r.patient.toString() === req.user._id.toString());
  if (already) throw ApiError.conflict('You have already reviewed this doctor');

  doctor.reviews.push({ patient: req.user._id, rating, comment });
  doctor.updateRating();
  await doctor.save();
  await cacheDelPattern('doctors:*');

  sendSuccess(res, { doctor }, 'Review added successfully', 201);
};

// @route GET /api/doctors/dashboard
const getDoctorDashboard = async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) throw ApiError.notFound('Doctor profile not found');

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);

  const [todayAppts, totalAppts, pendingAppts, earnings] = await Promise.all([
    Appointment.find({ doctor: doctor._id, date: { $gte: today, $lt: tomorrow }, status: { $in: ['confirmed', 'pending'] } }).populate('patient', 'name avatar'),
    Appointment.countDocuments({ doctor: doctor._id }),
    Appointment.countDocuments({ doctor: doctor._id, status: 'pending' }),
    Appointment.aggregate([{ $match: { doctor: doctor._id, isPaid: true } }, { $group: { _id: null, total: { $sum: '$fees' } } }])
  ]);

  sendSuccess(res, {
    doctor,
    stats: {
      todayAppointments: todayAppts.length,
      totalAppointments: totalAppts,
      pendingAppointments: pendingAppts,
      totalEarnings: earnings[0]?.total || 0,
      averageRating: doctor.averageRating,
      totalReviews: doctor.numReviews,
    },
    todayAppointments: todayAppts,
  });
};

module.exports = { getDoctors, getDoctorById, getAvailableSlots, updateDoctorProfile, addReview, getDoctorDashboard };
