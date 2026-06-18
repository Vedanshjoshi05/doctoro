import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient', phone: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const { data } = await authAPI.register(form);
      login(data.data.user, data.data.accessToken, data.data.refreshToken);
      toast.success('Account created! Welcome 🎉');
      navigate(form.role === 'doctor' ? '/doctor/profile' : '/');
    } catch { } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🩺</div>
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="text-gray-500 mt-1">Join DoctorApp today</p>
        </div>
        <div className="card shadow-md">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">I am a</label>
              <div className="grid grid-cols-2 gap-3">
                {['patient', 'doctor'].map((r) => (
                  <button type="button" key={r} onClick={() => setForm({ ...form, role: r })}
                    className={`py-2.5 px-4 rounded-lg border-2 text-sm font-medium transition-all ${
                      form.role === r ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600'
                    }`}>
                    {r === 'patient' ? '🙋 Patient' : '👨‍⚕️ Doctor'}
                  </button>
                ))}
              </div>
            </div>
            {[
              { label: 'Full Name', key: 'name', type: 'text', ph: 'John Doe' },
              { label: 'Email', key: 'email', type: 'email', ph: 'you@example.com' },
              { label: 'Phone', key: 'phone', type: 'tel', ph: '+91 98765 43210' },
              { label: 'Password', key: 'password', type: 'password', ph: 'Min 6 characters' },
            ].map(({ label, key, type, ph }) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input className="input" type={type} placeholder={ph} value={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.value })} required={key !== 'phone'} />
              </div>
            ))}
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
              {loading ? <><span className="spinner" /> Creating account...</> : 'Create Account →'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account? <Link to="/login" className="text-blue-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
