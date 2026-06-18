const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  day: { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'], required: true },
  startTime: { type: String, required: true }, // "09:00"
  endTime: { type: String, required: true },   // "17:00"
  slotDuration: { type: Number, default: 30 }, // minutes
  isAvailable: { type: Boolean, default: true },
});

const reviewSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    speciality: { type: String, required: true, index: true },
    degree: [String],
    experience: { type: Number, required: true, min: 0 },
    about: { type: String, maxlength: 1000 },
    fees: { type: Number, required: true, min: 0 },
    hospital: { type: String },
    hospitalAddress: {
      street: String, city: String, state: String, pincode: String,
    },
    availability: [slotSchema],
    unavailableDates: [{ type: Date }],
    reviews: [reviewSchema],
    totalRating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    totalAppointments: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    isApproved: { type: Boolean, default: false, index: true },
    isAvailable: { type: Boolean, default: true },
    languages: [String],
    tags: [String], // e.g. ["cardiologist", "heart specialist"]
  },
  { timestamps: true }
);

// Computed indexes
doctorSchema.index({ speciality: 1, isApproved: 1, isAvailable: 1 });
doctorSchema.index({ averageRating: -1 });

// Recalculate average rating after a review
doctorSchema.methods.updateRating = function () {
  if (this.reviews.length === 0) { this.averageRating = 0; return; }
  this.totalRating = this.reviews.reduce((sum, r) => sum + r.rating, 0);
  this.numReviews = this.reviews.length;
  this.averageRating = +(this.totalRating / this.numReviews).toFixed(1);
};

module.exports = mongoose.model('Doctor', doctorSchema);
