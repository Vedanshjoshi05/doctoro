# 🩺 Doctoro — AI-Powered Doctor Appointment Booking System

A production-ready MERN Stack healthcare platform that allows patients to discover doctors, book appointments, make secure online payments, and receive AI-powered healthcare assistance.

Built using React, Node.js, Express.js, MongoDB Atlas, Redis, BullMQ, Cloudinary, Razorpay, Docker, and OpenRouter AI.

---

# 🌐 Live Demo

### Frontend

https://doctoro.vercel.app

### Backend API

https://doctoro-4p6f.onrender.com

---

# 🚀 Features

## 👤 Patient Features

* User Registration & Login
* JWT Authentication
* Browse Doctors
* Filter by Speciality
* Doctor Profile Viewing
* Appointment Booking
* Appointment Cancellation
* Appointment History
* Secure Razorpay Payments
* AI Symptom Checker

## 👨‍⚕️ Doctor Features

* Doctor Dashboard
* Manage Profile
* Set Availability
* View Appointments
* Appointment Management
* Ratings & Reviews

## 🛡️ Admin Features

* Admin Dashboard
* Doctor Approval Workflow
* User Management
* Doctor Management
* Appointment Monitoring
* Revenue Analytics

## 🤖 AI Features

* AI Symptom Checker
* AI Doctor Recommendations
* AI Healthcare Assistant
* AI Prescription Explanation
* AI Health Insights
* AI Medical Guidance

## ⚙️ Technical Features

* JWT Access & Refresh Tokens
* Role-Based Authentication
* Redis Caching
* BullMQ Background Jobs
* Cloudinary Image Uploads
* Razorpay Payment Integration
* MongoDB Atlas
* Docker Support
* REST APIs
* Responsive UI
* Error Handling
* Input Validation
* Security Middleware

---

# 🛠️ Tech Stack

## Frontend

* React 18
* React Router DOM
* Axios
* Tailwind CSS
* Recharts
* React Hot Toast

## Backend

* Node.js
* Express.js
* MongoDB Atlas
* Mongoose

## Authentication

* JWT
* bcryptjs

## AI

* OpenRouter API
* DeepSeek AI

## Payments

* Razorpay

## Storage

* Cloudinary

## Caching & Queues

* Redis
* BullMQ

## DevOps

* Docker
* Render
* Vercel

---

# 📁 Project Structure

```bash
doctoro/
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── jobs/
│   │   ├── config/
│   │   └── utils/
│   │
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── context/
│   │   └── services/
│   │
│   ├── public/
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

# 🔐 Authentication & Security

* JWT Authentication
* Refresh Tokens
* Password Hashing (bcrypt)
* Helmet Security Headers
* Rate Limiting
* XSS Protection
* MongoDB Sanitization
* HPP Protection
* Input Validation

---

# 🗄️ Database Models

## User

```javascript
name
email
password
phone
role
avatar
address
medicalHistory
allergies
bloodGroup
```

## Doctor

```javascript
speciality
degree
experience
fees
hospital
availability
reviews
averageRating
languages
```

## Appointment

```javascript
patient
doctor
date
timeSlot
status
symptoms
notes
payment
isPaid
```

## Payment

```javascript
appointment
amount
status
razorpayOrderId
razorpayPaymentId
refundDetails
```

---

# 🤖 AI Integration

Doctoro integrates OpenRouter AI APIs to provide intelligent healthcare assistance.

### AI Symptom Checker

Analyzes symptoms and provides:

* Possible Conditions
* Severity Assessment
* Recommended Doctor Specialty
* Suggested Actions

### AI Doctor Recommendation

Suggests suitable doctors based on:

* Symptoms
* Speciality
* Ratings
* Experience

### AI Healthcare Assistant

Answers general healthcare-related questions and appointment guidance.

---

# 💳 Payment Integration

Integrated with Razorpay:

* Create Orders
* Verify Payments
* Track Payment History
* Appointment Confirmation after Payment

---

# ☁️ Cloudinary Integration

Used for:

* User Profile Images
* Doctor Images
* Medical Report Uploads

---

# ⚡ Redis & BullMQ

### Redis

Used for:

* User Cache
* Doctor Listings Cache
* Faster API Responses

### BullMQ

Used for:

* Email Queues
* Background Tasks
* Appointment Notifications

---

# 🐳 Docker Support

Run locally using Docker:

```bash
docker compose up --build
```

---

# ⚙️ Local Setup

## Clone Repository

```bash
git clone https://github.com/Vedanshjoshi05/doctoro.git
cd doctoro
```

## Backend Setup

```bash
cd backend

npm install

npm run dev
```

## Frontend Setup

```bash
cd frontend

npm install

npm start
```

---

# 🔑 Environment Variables

Create `.env` file inside backend:

```env
MONGO_URI=your_mongodb_uri

JWT_SECRET=your_secret

JWT_REFRESH_SECRET=your_refresh_secret

OPENROUTER_API_KEY=your_api_key

OPENROUTER_MODEL=deepseek/deepseek-chat-v3-0324

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_secret

RAZORPAY_KEY_ID=your_key
RAZORPAY_KEY_SECRET=your_secret

REDIS_URL=your_redis_url
```

---

# 🚀 Deployment

## Frontend

* Vercel

## Backend

* Render

## Database

* MongoDB Atlas

## Storage

* Cloudinary

## Cache

* Redis

---

# 📈 Future Enhancements

* Video Consultation
* Real-Time Notifications
* AI Medical Report Analysis
* Mobile Application
* Multi-Hospital Support
* Appointment Reminder System

---

# 👨‍💻 Author

**Vedansh Joshi**

B.Tech CSE Student

MERN Stack Developer

GitHub:
https://github.com/Vedanshjoshi05

---

# ⭐ If you like this project

Give it a star on GitHub and feel free to contribute.

Built with ❤️ using MERN Stack, AI, Redis, BullMQ, Docker, Razorpay, Cloudinary and MongoDB Atlas.
