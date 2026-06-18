import React from 'react';
import { Link } from 'react-router-dom';

// ── Spinner ──────────────────────────────────────────────────────────────────
export default function Spinner({ size = 'md', center = false }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' };
  const el = <div className={`${sizes[size]} animate-spin rounded-full border-2 border-blue-600 border-t-transparent`} />;
  return center ? <div className="flex justify-center py-12">{el}</div> : el;
}

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🩺</span>
            <span className="text-white text-lg font-bold">DoctorApp</span>
          </div>
          <p className="text-sm text-gray-400">AI-powered doctor appointment booking platform for better healthcare access.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            {[['/', 'Home'], ['/doctors', 'Find Doctors'], ['/login', 'Login'], ['/register', 'Sign Up']].map(([to, label]) => (
              <li key={to}><Link to={to} className="hover:text-white transition-colors">{label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">AI Features</h4>
          <ul className="space-y-2 text-sm">
            {[['/ai/symptoms', 'Symptom Checker'], ['/ai/recommend', 'Doctor Recommendation'], ['/ai/report', 'Report Analyzer'], ['/ai/chat', 'AI Assistant']].map(([to, label]) => (
              <li key={to}><Link to={to} className="hover:text-white transition-colors">{label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Contact</h4>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>📧 support@doctorapp.com</li>
            <li>📞 +91 98765 43210</li>
            <li>🏥 Mumbai, India</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-800 py-4 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} DoctorApp. Built with MERN + AI.
      </div>
    </footer>
  );
}

export function StarRating({ rating = 0, size = 'sm', showCount, count }) {
  const s = { sm: 'text-sm', md: 'text-base', lg: 'text-lg' }[size];
  return (
    <span className={`flex items-center gap-1 ${s}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-300'}>★</span>
      ))}
      {showCount && <span className="text-gray-500 text-xs ml-1">({count || 0})</span>}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    pending:   'badge-yellow', confirmed: 'badge-blue', completed: 'badge-green',
    cancelled: 'badge-red',   'no-show':  'badge-gray',
    paid: 'badge-green', refunded: 'badge-yellow', failed: 'badge-red',
    approved: 'badge-green', rejected: 'badge-red',
  };
  return <span className={`badge ${map[status] || 'badge-gray'}`}>{status}</span>;
}

export function EmptyState({ icon = '📭', title, message, action }) {
  return (
    <div className="text-center py-16">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 mb-6">{message}</p>
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ icon, label, value, sub, color = 'blue' }) {
  const colors = { blue: 'bg-blue-50 text-blue-600', green: 'bg-green-50 text-green-600', yellow: 'bg-yellow-50 text-yellow-600', red: 'bg-red-50 text-red-600', purple: 'bg-purple-50 text-purple-600' };
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${colors[color]}`}>{icon}</div>
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null;
  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-xl w-full ${sizes[size]} max-h-[90vh] overflow-y-auto animate-slide-up`}>
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
