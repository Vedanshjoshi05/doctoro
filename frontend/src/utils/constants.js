export const SPECIALITIES = [
  'General Physician','Cardiologist','Dermatologist','Neurologist',
  'Orthopedist','Pediatrician','Psychiatrist','Gynecologist',
  'ENT Specialist','Ophthalmologist','Urologist','Oncologist',
];

export const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export const APPOINTMENT_TYPES = [
  { value: 'in-person', label: '🏥 In Person' },
  { value: 'video',     label: '📹 Video Call' },
  { value: 'phone',     label: '📞 Phone Call' },
];

export const STATUS_COLORS = {
  pending:   'badge-yellow',
  confirmed: 'badge-blue',
  completed: 'badge-green',
  cancelled: 'badge-red',
  'no-show': 'badge-gray',
};

export const SORT_OPTIONS = [
  { value: 'averageRating', label: 'Highest Rated' },
  { value: 'fees',          label: 'Lowest Fee' },
  { value: 'experience',    label: 'Most Experienced' },
];

export const API_BASE = process.env.REACT_APP_API_URL || '/api';
