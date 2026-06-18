require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

const SPECIALITIES = ['Cardiologist','Dermatologist','Neurologist','Orthopedist','Pediatrician','Psychiatrist','General Physician','Gynecologist','ENT Specialist','Ophthalmologist'];

const AVAILABILITY = [
  { day: 'Monday',    startTime: '09:00', endTime: '17:00', slotDuration: 30, isAvailable: true },
  { day: 'Tuesday',   startTime: '09:00', endTime: '17:00', slotDuration: 30, isAvailable: true },
  { day: 'Wednesday', startTime: '09:00', endTime: '13:00', slotDuration: 30, isAvailable: true },
  { day: 'Thursday',  startTime: '14:00', endTime: '19:00', slotDuration: 30, isAvailable: true },
  { day: 'Friday',    startTime: '09:00', endTime: '17:00', slotDuration: 30, isAvailable: true },
];

const seedDatabase = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing
  await User.deleteMany({ role: { $ne: 'admin' } });
  await Doctor.deleteMany({});
  console.log('Cleared non-admin data');

  // Create admin
  let admin = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (!admin) {
    admin = await User.create({
      name: 'Super Admin',
      email: process.env.ADMIN_EMAIL || 'admin@doctorapp.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
      role: 'admin',
      isVerified: true,
    });
    console.log('Admin created:', admin.email);
  }

  // Create sample doctors
  for (let i = 0; i < 10; i++) {
    const sp = SPECIALITIES[i];
    const user = await User.create({
      name: `Dr. ${['Rahul', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Ananya', 'Rohan', 'Meera', 'Arjun', 'Kavya'][i]} ${['Sharma', 'Gupta', 'Singh', 'Patel', 'Kumar', 'Mehta', 'Joshi', 'Das', 'Reddy', 'Nair'][i]}`,
      email: `doctor${i + 1}@doctorapp.com`,
      password: 'Doctor@123',
      role: 'doctor',
      isVerified: true,
      gender: i % 2 === 0 ? 'male' : 'female',
      phone: `98765432${String(i).padStart(2,'0')}`,
    });

    await Doctor.create({
      user: user._id,
      speciality: sp,
      degree: ['MBBS', 'MD'],
      experience: 3 + i * 2,
      about: `Dr. ${user.name.split(' ')[1]} is an experienced ${sp} with ${3 + i * 2} years of practice. Known for patient-friendly consultations.`,
      fees: 300 + i * 100,
      hospital: `City Medical Center ${i + 1}`,
      hospitalAddress: { street: `${i + 1}2, Medical Lane`, city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
      availability: AVAILABILITY,
      isApproved: true,
      isAvailable: true,
      languages: ['English', 'Hindi'],
      averageRating: +(3.5 + Math.random() * 1.5).toFixed(1),
      numReviews: Math.floor(Math.random() * 100),
    });
    console.log(`Doctor ${i + 1} created: ${user.email}`);
  }

  console.log('\n✅ Seed complete!');
  console.log('Admin:', process.env.ADMIN_EMAIL || 'admin@doctorapp.com', '/', process.env.ADMIN_PASSWORD || 'Admin@123');
  console.log('Doctors: doctor1@doctorapp.com to doctor10@doctorapp.com / Doctor@123');
  process.exit(0);
};

seedDatabase().catch((err) => { console.error(err); process.exit(1); });
