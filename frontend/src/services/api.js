import axios from 'axios';
import toast from 'react-hot-toast';

// In development, proxy handles /api → localhost:5000
// In production, set REACT_APP_API_URL=https://your-backend.onrender.com
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL ? `${process.env.REACT_APP_API_URL}/api` : '/api',
  timeout: 30000,
});

// Request: attach token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response: handle 401 / token refresh
API.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = localStorage.getItem('refreshToken');
        if (!refresh) throw new Error('No refresh token');
        const { data } = await axios.post(
          process.env.REACT_APP_API_URL
            ? `${process.env.REACT_APP_API_URL}/api/auth/refresh`
            : '/api/auth/refresh',
          { refreshToken: refresh }
        );
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('refreshToken', data.data.refreshToken);
        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return API(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    const msg = err.response?.data?.message || 'Something went wrong';
    if (err.response?.status !== 401) toast.error(msg);
    return Promise.reject(err);
  }
);

export const authAPI = {
  register:        (d)     => API.post('/auth/register', d),
  login:           (d)     => API.post('/auth/login', d),
  logout:          ()      => API.post('/auth/logout'),
  getMe:           ()      => API.get('/auth/me'),
  forgotPassword:  (email) => API.post('/auth/forgot-password', { email }),
  resetPassword:   (token, password) => API.post(`/auth/reset-password/${token}`, { password }),
  refresh:         (refreshToken) => API.post('/auth/refresh', { refreshToken }),
};

export const userAPI = {
  getProfile:      ()  => API.get('/users/profile'),
  updateProfile:   (d) => API.put('/users/profile', d),
  uploadAvatar:    (fd) => API.post('/users/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  changePassword:  (d) => API.put('/users/change-password', d),
};

export const doctorAPI = {
  getAll:          (params) => API.get('/doctors', { params }),
  getById:         (id)     => API.get(`/doctors/${id}`),
  getSlots:        (id, date) => API.get(`/doctors/${id}/slots`, { params: { date } }),
  updateProfile:   (d)     => API.put('/doctors/profile', d),
  addReview:       (id, d) => API.post(`/doctors/${id}/reviews`, d),
  getDashboard:    ()      => API.get('/doctors/dashboard'),
};

export const appointmentAPI = {
  book:            (d)      => API.post('/appointments', d),
  getMy:           (params) => API.get('/appointments/my', { params }),
  getDoctorAppts:  (params) => API.get('/appointments/doctor', { params }),
  getById:         (id)     => API.get(`/appointments/${id}`),
  cancel:          (id, reason) => API.patch(`/appointments/${id}/cancel`, { reason }),
  reschedule:      (id, d) => API.patch(`/appointments/${id}/reschedule`, d),
  complete:        (id, d) => API.patch(`/appointments/${id}/complete`, d),
};

export const paymentAPI = {
  createOrder:     (appointmentId) => API.post('/payments/create-order', { appointmentId }),
  verify:          (d)  => API.post('/payments/verify', d),
  getHistory:      ()   => API.get('/payments/history'),
  refund:          (paymentId, d) => API.post(`/payments/refund/${paymentId}`, d),
};

export const adminAPI = {
  getDashboard:    ()       => API.get('/admin/dashboard'),
  getUsers:        (params) => API.get('/admin/users', { params }),
  toggleUser:      (id)     => API.patch(`/admin/users/${id}/toggle`),
  getPendingDoctors: ()     => API.get('/admin/doctors/pending'),
  approveDoctor:   (id, approve) => API.patch(`/admin/doctors/${id}/approve`, { approve }),
  deleteDoctor:    (id)     => API.delete(`/admin/doctors/${id}`),
  getAllAppointments: (params) => API.get('/admin/appointments', { params }),
};

export const aiAPI = {
  checkSymptoms:       (d) => API.post('/ai/symptom-checker', d),
  recommendDoctors:    (d) => API.post('/ai/recommend-doctors', d),
  analyzeReport:       (d) => API.post('/ai/analyze-report', d),
  chatbot:             (d) => API.post('/ai/chatbot', d),
  explainPrescription: (d) => API.post('/ai/explain-prescription', d),
  getHealthInsights:   ()  => API.get('/ai/health-insights'),
};

export default API;
