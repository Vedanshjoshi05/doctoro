import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Spinner from './components/common/Spinner';

// Auth pages
import Login    from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

// Patient pages
import Home           from './pages/patient/Home';
import DoctorList     from './pages/patient/DoctorList';
import DoctorDetail   from './pages/patient/DoctorDetail';
import BookAppointment from './pages/patient/BookAppointment';
import MyAppointments from './pages/patient/MyAppointments';
import PatientProfile from './pages/patient/PatientProfile';
import PaymentPage    from './pages/patient/PaymentPage';

// Doctor pages
import DoctorDashboard  from './pages/doctor/DoctorDashboard';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorProfile    from './pages/doctor/DoctorProfile';

// Admin pages
import AdminDashboard  from './pages/admin/AdminDashboard';
import AdminDoctors    from './pages/admin/AdminDoctors';
import AdminUsers      from './pages/admin/AdminUsers';
import AdminAppointments from './pages/admin/AdminAppointments';

// AI pages
import SymptomChecker      from './pages/ai/SymptomChecker';
import DoctorRecommendation from './pages/ai/DoctorRecommendation';
import ReportAnalyzer      from './pages/ai/ReportAnalyzer';
import AIChatbot           from './pages/ai/AIChatbot';
import PrescriptionExplainer from './pages/ai/PrescriptionExplainer';
import HealthDashboard     from './pages/ai/HealthDashboard';

// Guards
const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  return user ? <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'doctor' ? '/doctor' : '/'} replace /> : children;
};

const AppRoutes = () => (
  <>
    <Navbar />
    <main className="min-h-screen">
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/doctors" element={<DoctorList />} />
        <Route path="/doctors/:id" element={<DoctorDetail />} />
        <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />

        {/* Patient */}
        <Route path="/book/:doctorId" element={<PrivateRoute roles={['patient']}><BookAppointment /></PrivateRoute>} />
        <Route path="/appointments"   element={<PrivateRoute roles={['patient']}><MyAppointments /></PrivateRoute>} />
        <Route path="/profile"        element={<PrivateRoute roles={['patient']}><PatientProfile /></PrivateRoute>} />
        <Route path="/payment/:appointmentId" element={<PrivateRoute roles={['patient']}><PaymentPage /></PrivateRoute>} />

        {/* Doctor */}
        <Route path="/doctor"               element={<PrivateRoute roles={['doctor']}><DoctorDashboard /></PrivateRoute>} />
        <Route path="/doctor/appointments"  element={<PrivateRoute roles={['doctor']}><DoctorAppointments /></PrivateRoute>} />
        <Route path="/doctor/profile"       element={<PrivateRoute roles={['doctor']}><DoctorProfile /></PrivateRoute>} />

        {/* Admin */}
        <Route path="/admin"              element={<PrivateRoute roles={['admin']}><AdminDashboard /></PrivateRoute>} />
        <Route path="/admin/doctors"      element={<PrivateRoute roles={['admin']}><AdminDoctors /></PrivateRoute>} />
        <Route path="/admin/users"        element={<PrivateRoute roles={['admin']}><AdminUsers /></PrivateRoute>} />
        <Route path="/admin/appointments" element={<PrivateRoute roles={['admin']}><AdminAppointments /></PrivateRoute>} />

        {/* AI */}
        <Route path="/ai/symptoms"     element={<PrivateRoute><SymptomChecker /></PrivateRoute>} />
        <Route path="/ai/recommend"    element={<PrivateRoute><DoctorRecommendation /></PrivateRoute>} />
        <Route path="/ai/report"       element={<PrivateRoute><ReportAnalyzer /></PrivateRoute>} />
        <Route path="/ai/chat"         element={<PrivateRoute><AIChatbot /></PrivateRoute>} />
        <Route path="/ai/prescription" element={<PrivateRoute><PrescriptionExplainer /></PrivateRoute>} />
        <Route path="/ai/health"       element={<PrivateRoute><HealthDashboard /></PrivateRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
    <Footer />
  </>
);

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      </Router>
    </AuthProvider>
  );
}
