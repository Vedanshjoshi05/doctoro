const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
    date: { type: Date, required: true, index: true },
    timeSlot: { type: String, required: true }, // "10:00 - 10:30"
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no-show'],
      default: 'pending',
      index: true,
    },
    type: { type: String, enum: ['in-person', 'video', 'phone'], default: 'in-person' },
    symptoms: { type: String, maxlength: 1000 },
    notes: { type: String, maxlength: 1000 }, // doctor's notes
    prescription: { type: String },
    cancellationReason: { type: String },
    cancelledBy: { type: String, enum: ['patient', 'doctor', 'admin'] },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    isPaid: { type: Boolean, default: false },
    fees: { type: Number, required: true },
    reminderSent: { type: Boolean, default: false },
    followUp: { type: Date },
    aiSummary: { type: String }, // AI-generated appointment summary
  },
  { timestamps: true }
);

appointmentSchema.index({ patient: 1, date: -1 });
appointmentSchema.index({ doctor: 1, date: 1, status: 1 });
appointmentSchema.index({ date: 1, status: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
