const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const sendMail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: `"${process.env.FROM_NAME || 'DoctorApp'}" <${process.env.FROM_EMAIL}>`,
      to, subject, html,
    });
    logger.info(`Email sent → ${to}: ${subject}`);
  } catch (err) {
    logger.error(`Email failed → ${to}: ${err.message}`);
  }
};

// ── Templates ─────────────────────────────────────────────────────────────────

// Called by queue with { name, email }
const sendWelcomeEmail = ({ name, email }) =>
  sendMail({
    to: email,
    subject: 'Welcome to DoctorApp 🩺',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:auto">
      <h2 style="color:#2563eb">Welcome, ${name}!</h2>
      <p>Your account has been created. You can now book appointments with top doctors.</p>
      <a href="${process.env.CLIENT_URL}" style="display:inline-block;background:#2563eb;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin:16px 0">
        Go to DoctorApp
      </a>
    </div>`,
  });

// Called by queue with { name, email, resetUrl }
const sendPasswordResetEmail = ({ name, email, resetUrl }) =>
  sendMail({
    to: email,
    subject: '🔐 Password Reset Request — DoctorApp',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:auto">
      <h2>Reset Your Password</h2>
      <p>Hello ${name},</p>
      <p>Click the button below to reset your password. This link expires in <strong>10 minutes</strong>.</p>
      <a href="${resetUrl}" style="display:inline-block;background:#dc2626;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;margin:16px 0">
        Reset Password
      </a>
      <p style="color:#666;font-size:12px">If you didn't request this, safely ignore this email.</p>
    </div>`,
  });

// Called by queue with { patientEmail, patientName, doctorName, date, timeSlot, fees }
const sendAppointmentConfirmation = ({ patientEmail, patientName, doctorName, date, timeSlot, fees }) =>
  sendMail({
    to: patientEmail,
    subject: '✅ Appointment Confirmed — DoctorApp',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:auto">
      <h2 style="color:#16a34a">Appointment Confirmed!</h2>
      <p>Hello ${patientName},</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0">
        <tr><td style="padding:8px;background:#f3f4f6"><b>Doctor</b></td><td style="padding:8px">Dr. ${doctorName}</td></tr>
        <tr><td style="padding:8px;background:#f3f4f6"><b>Date</b></td><td style="padding:8px">${new Date(date).toDateString()}</td></tr>
        <tr><td style="padding:8px;background:#f3f4f6"><b>Time</b></td><td style="padding:8px">${timeSlot}</td></tr>
        <tr><td style="padding:8px;background:#f3f4f6"><b>Fees</b></td><td style="padding:8px">₹${fees}</td></tr>
      </table>
      <a href="${process.env.CLIENT_URL}/appointments" style="display:inline-block;background:#2563eb;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none">
        View Appointment
      </a>
    </div>`,
  });

// Called by queue with { patientEmail, patientName, doctorName, date, reason }
const sendAppointmentCancellation = ({ patientEmail, patientName, doctorName, date, reason }) =>
  sendMail({
    to: patientEmail,
    subject: '❌ Appointment Cancelled — DoctorApp',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:auto">
      <h2 style="color:#dc2626">Appointment Cancelled</h2>
      <p>Hello ${patientName},</p>
      <p>Your appointment with <strong>Dr. ${doctorName}</strong> on <strong>${new Date(date).toDateString()}</strong> has been cancelled.</p>
      <p><b>Reason:</b> ${reason || 'Not specified'}</p>
      <p>If you were charged, a refund will be processed within 5–7 business days.</p>
      <a href="${process.env.CLIENT_URL}/doctors" style="display:inline-block;background:#2563eb;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px">
        Book Again
      </a>
    </div>`,
  });

module.exports = {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendAppointmentConfirmation,
  sendAppointmentCancellation,
};
