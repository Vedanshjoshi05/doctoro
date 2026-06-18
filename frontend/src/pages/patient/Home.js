import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doctorAPI } from '../../services/api';
import DoctorCard from '../../components/common/DoctorCard';
import Spinner from '../../components/common/Spinner';

const SPECIALITIES = [
  { icon: '❤️', name: 'Cardiologist' }, { icon: '🧠', name: 'Neurologist' },
  { icon: '🦴', name: 'Orthopedist' }, { icon: '👶', name: 'Pediatrician' },
  { icon: '🧬', name: 'Dermatologist' }, { icon: '👁️', name: 'Ophthalmologist' },
  { icon: '🩺', name: 'General Physician' }, { icon: '🧘', name: 'Psychiatrist' },
];

export default function Home() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    doctorAPI.getAll({ limit: 6 }).then(({ data }) => setDoctors(data.data || [])).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 grid md:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-in">
            <div className="inline-flex items-center gap-2 bg-blue-500/30 px-3 py-1 rounded-full text-sm mb-4">
              <span>✨</span> AI-Powered Healthcare Platform
            </div>
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
              Book Doctors,<br /><span className="text-blue-200">Get Healthy Faster</span>
            </h1>
            <p className="text-blue-100 text-lg mb-8">Connect with top doctors instantly. Use AI to check symptoms, get recommendations, and manage your health all in one place.</p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-lg">
              <input className="flex-1 px-4 py-3 rounded-xl text-gray-900 outline-none text-sm"
                placeholder="Search by doctor name or speciality..."
                value={search} onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && navigate(`/doctors?search=${search}`)} />
              <button onClick={() => navigate(`/doctors?search=${search}`)}
                className="bg-white text-blue-600 font-semibold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors">
                Search
              </button>
            </div>
            <div className="flex items-center gap-6 mt-8 text-sm text-blue-100">
              <span>✅ 100+ Doctors</span><span>✅ Verified Profiles</span><span>✅ AI-Powered</span>
            </div>
          </div>
          <div className="hidden md:grid grid-cols-2 gap-4">
            {[
              { icon: '🤖', title: 'AI Symptom Check', desc: 'Analyse symptoms instantly', to: '/ai/symptoms' },
              { icon: '📊', title: 'Health Dashboard', desc: 'Track your health metrics', to: '/ai/health' },
              { icon: '📋', title: 'Report Analyzer', desc: 'Understand medical reports', to: '/ai/report' },
              { icon: '💊', title: 'Prescription Help', desc: 'Explain your medicines', to: '/ai/prescription' },
            ].map((f) => (
              <Link key={f.title} to={f.to} className="bg-white/10 backdrop-blur rounded-2xl p-5 hover:bg-white/20 transition-colors">
                <div className="text-3xl mb-2">{f.icon}</div>
                <div className="font-semibold text-sm">{f.title}</div>
                <div className="text-xs text-blue-200 mt-1">{f.desc}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Specialities */}
      <section className="page-container">
        <h2 className="section-title text-center">Browse by Speciality</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {SPECIALITIES.map((s) => (
            <Link key={s.name} to={`/doctors?speciality=${encodeURIComponent(s.name)}`}
              className="card-hover text-center py-4 hover:border-blue-200">
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-xs font-medium text-gray-700">{s.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="page-container pt-0">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Featured Doctors</h2>
          <Link to="/doctors" className="text-blue-600 font-medium hover:underline text-sm">View all →</Link>
        </div>
        {loading ? <Spinner center /> : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctors.map((d) => <DoctorCard key={d._id} doctor={d} />)}
          </div>
        )}
      </section>

      {/* AI Features Banner */}
      <section className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Powered by AI for Better Healthcare</h2>
          <p className="text-purple-100 mb-8 max-w-xl mx-auto">Use our AI tools to check symptoms, get doctor recommendations, analyse reports, and understand prescriptions — all in seconds.</p>
          <div className="flex flex-wrap justify-center gap-3">
            {[['🔬 Check Symptoms', '/ai/symptoms'], ['🤖 AI Assistant', '/ai/chat'], ['📋 Analyse Report', '/ai/report'], ['💊 Explain Medicine', '/ai/prescription']].map(([label, to]) => (
              <Link key={to} to={to} className="bg-white/20 hover:bg-white/30 px-5 py-2.5 rounded-full text-sm font-medium transition-colors">{label}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="page-container">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[['100+', 'Verified Doctors'], ['10,000+', 'Happy Patients'], ['6', 'AI Features'], ['24/7', 'Support']].map(([val, label]) => (
            <div key={label} className="card">
              <div className="text-3xl font-bold text-blue-600">{val}</div>
              <div className="text-gray-500 text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
