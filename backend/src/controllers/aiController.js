const { chat, chatJSON } = require('../utils/openrouter');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { ApiError, sendSuccess } = require('../utils/ApiError');

// ─── 1. AI Symptom Checker ────────────────────────────────────────────────────
// @route POST /api/ai/symptom-checker
const symptomChecker = async (req, res) => {
  const { symptoms, age, gender } = req.body;
  if (!symptoms) throw ApiError.badRequest('Symptoms are required');

  const result = await chatJSON([
    { role: 'system', content: 'You are a medical AI assistant. Respond with valid JSON only. Never give definitive diagnoses — always recommend seeing a real doctor.' },
    {
      role: 'user',
      content: `Patient: Age ${age || 'unknown'}, Gender ${gender || 'unknown'}
Symptoms: ${symptoms}

Analyze and return JSON:
{
  "possibleConditions": [{"name":"","likelihood":"high|medium|low","description":""}],
  "recommendedSpeciality": "",
  "severity": "emergency|urgent|moderate|mild",
  "emergencyWarning": "",
  "homeRemedies": [],
  "whenToSeeDoctor": "",
  "redFlags": [],
  "disclaimer": "AI analysis is not a substitute for professional medical advice."
}`
    }
  ], { max_tokens: 900, temperature: 0.3 });

  sendSuccess(res, { analysis: result });
};

// ─── 2. AI Doctor Recommendation ─────────────────────────────────────────────
// @route POST /api/ai/recommend-doctors
const recommendDoctors = async (req, res) => {
  const { symptoms, speciality, city, maxFee } = req.body;

  // Get doctors from DB
  const query = { isApproved: true, isAvailable: true };
  if (speciality) query.speciality = new RegExp(speciality, 'i');
  if (maxFee) query.fees = { $lte: Number(maxFee) };

  const doctors = await Doctor.find(query)
    .populate('user', 'name avatar')
    .sort('-averageRating')
    .limit(20)
    .select('speciality experience fees averageRating numReviews hospital about languages');

  if (!doctors.length) return sendSuccess(res, { recommendations: [], message: 'No doctors found' });

  const doctorList = doctors.map((d, i) => ({
    index: i,
    name: d.user.name,
    speciality: d.speciality,
    experience: d.experience,
    fees: d.fees,
    rating: d.averageRating,
    about: d.about?.slice(0, 100),
  }));

  const result = await chatJSON([
    { role: 'system', content: 'You are a medical assistant helping patients find the right doctor. Return valid JSON only.' },
    {
      role: 'user',
      content: `Patient symptoms: "${symptoms || 'Not specified'}"
Available doctors (indexed): ${JSON.stringify(doctorList)}

Rank top 5 best matches and return:
{
  "recommendations": [
    {
      "index": 0,
      "matchScore": 95,
      "reason": "Best match because...",
      "highlights": ["experienced", "highly rated"]
    }
  ],
  "suggestedSpeciality": "",
  "tip": "General advice for the patient"
}`
    }
  ], { max_tokens: 700, temperature: 0.4 });

  // Merge AI scores with doctor data
  const recommendations = (result.recommendations || []).map((r) => ({
    ...r,
    doctor: doctors[r.index],
  }));

  sendSuccess(res, { recommendations, suggestedSpeciality: result.suggestedSpeciality, tip: result.tip });
};

// ─── 3. AI Medical Report Analyzer ───────────────────────────────────────────
// @route POST /api/ai/analyze-report
const analyzeReport = async (req, res) => {
  const { reportText, reportType } = req.body;
  if (!reportText) throw ApiError.badRequest('Report text is required');

  const result = await chatJSON([
    { role: 'system', content: 'You are a medical report interpreter. Explain reports in simple, patient-friendly language. Return valid JSON only.' },
    {
      role: 'user',
      content: `Report type: ${reportType || 'Medical Report'}
Report content:
${reportText.slice(0, 3000)}

Analyze and return:
{
  "summary": "Plain-language summary for patient",
  "keyFindings": [{"parameter":"","value":"","normalRange":"","status":"normal|abnormal|borderline","explanation":""}],
  "abnormalValues": [{"parameter":"","value":"","concern":"","recommendation":""}],
  "overallAssessment": "normal|needs_attention|concerning",
  "recommendations": [],
  "followUpNeeded": true,
  "urgency": "routine|soon|urgent",
  "disclaimer": "This analysis is AI-generated. Please consult your doctor for medical advice."
}`
    }
  ], { max_tokens: 1200, temperature: 0.3 });

  sendSuccess(res, { analysis: result });
};

// ─── 4. AI Appointment Chatbot ────────────────────────────────────────────────
// @route POST /api/ai/chatbot
const appointmentChatbot = async (req, res) => {
  const { message, history = [] } = req.body;
  if (!message) throw ApiError.badRequest('Message is required');

  const systemPrompt = `You are a helpful medical appointment assistant for DoctorApp. You help patients:
- Find the right doctor for their symptoms
- Book, reschedule, or cancel appointments
- Answer FAQs about the platform
- Provide general health guidance

Keep responses concise and friendly. If someone asks to book an appointment, guide them to /doctors page.
For emergencies, always say: "This sounds like an emergency. Please call 112 or go to the nearest ER immediately."`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-8).map((h) => ({ role: h.role, content: h.content })),
    { role: 'user', content: message },
  ];

  const reply = await chat(messages, { max_tokens: 400, temperature: 0.7 });

  sendSuccess(res, { reply, timestamp: new Date().toISOString() });
};

// ─── 5. AI Prescription Explainer ────────────────────────────────────────────
// @route POST /api/ai/explain-prescription
const explainPrescription = async (req, res) => {
  const { prescription, patientAge, conditions } = req.body;
  if (!prescription) throw ApiError.badRequest('Prescription text is required');

  const result = await chatJSON([
    { role: 'system', content: 'You are a pharmacist AI helping patients understand prescriptions. Use simple language. Return valid JSON only.' },
    {
      role: 'user',
      content: `Patient age: ${patientAge || 'unknown'}, Conditions: ${conditions || 'none specified'}
Prescription: ${prescription}

Explain and return:
{
  "medicines": [
    {
      "name": "",
      "genericName": "",
      "purpose": "What it treats",
      "dosageExplained": "Easy-to-understand dosage",
      "timing": "When to take (before/after meals)",
      "duration": "",
      "commonSideEffects": [],
      "seriousSideEffects": [],
      "importantWarnings": []
    }
  ],
  "drugInteractions": [],
  "generalTips": [],
  "followUpDate": "",
  "disclaimer": "Always follow your doctor's instructions."
}`
    }
  ], { max_tokens: 1200, temperature: 0.3 });

  sendSuccess(res, { explanation: result });
};

// ─── 6. AI Health Dashboard ───────────────────────────────────────────────────
// @route GET /api/ai/health-insights
const getHealthInsights = async (req, res) => {
  const user = req.user;

  // Gather patient history
  const appointments = await Appointment.find({ patient: user._id, status: 'completed' })
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name' }, select: 'speciality' })
    .sort({ date: -1 })
    .limit(10)
    .select('date symptoms notes prescription followUp');

  const patientContext = {
    age: user.dateOfBirth ? Math.floor((Date.now() - new Date(user.dateOfBirth)) / 31557600000) : null,
    gender: user.gender,
    bloodGroup: user.bloodGroup,
    allergies: user.allergies,
    medicalHistory: user.medicalHistory,
    recentAppointments: appointments.map((a) => ({
      date: a.date,
      speciality: a.doctor?.speciality,
      symptoms: a.symptoms,
      notes: a.notes,
    })),
  };

  const result = await chatJSON([
    { role: 'system', content: 'You are an AI health advisor. Provide personalized health insights based on patient history. Return valid JSON only.' },
    {
      role: 'user',
      content: `Patient data: ${JSON.stringify(patientContext)}

Generate personalized health dashboard insights:
{
  "healthScore": 0-100,
  "insights": [{"category":"","insight":"","priority":"high|medium|low"}],
  "riskFactors": [{"factor":"","risk":"low|medium|high","recommendation":""}],
  "recommendations": [],
  "followUpSuggestions": [],
  "healthTrends": [],
  "nextCheckup": "",
  "disclaimer": "AI insights are informational only. Consult your doctor for medical advice."
}`
    }
  ], { max_tokens: 1000, temperature: 0.4 });

  sendSuccess(res, { insights: result });
};

module.exports = { symptomChecker, recommendDoctors, analyzeReport, appointmentChatbot, explainPrescription, getHealthInsights };
