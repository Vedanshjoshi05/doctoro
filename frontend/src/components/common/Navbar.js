import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NavLink = ({ to, children, onClick }) => {
  const { pathname } = useLocation();
  const active = pathname === to || pathname.startsWith(to + '/');
  return (
    <Link to={to} onClick={onClick}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        active ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
      }`}>
      {children}
    </Link>
  );
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const patientLinks = [
    { to: '/', label: 'Home' }, { to: '/doctors', label: 'Find Doctors' },
    { to: '/appointments', label: 'My Appointments' },
  ];
  const doctorLinks = [
    { to: '/doctor', label: 'Dashboard' }, { to: '/doctor/appointments', label: 'Appointments' }, { to: '/doctor/profile', label: 'Profile' },
  ];
  const adminLinks = [
    { to: '/admin', label: 'Dashboard' }, { to: '/admin/doctors', label: 'Doctors' },
    { to: '/admin/users', label: 'Users' }, { to: '/admin/appointments', label: 'Appointments' },
  ];
  const aiLinks = [
    { to: '/ai/symptoms', label: '🔬 Symptom Check' }, { to: '/ai/chat', label: '🤖 AI Assistant' },
    { to: '/ai/health', label: '📊 Health Dashboard' },
  ];

  const links = !user ? [] : user.role === 'admin' ? adminLinks : user.role === 'doctor' ? doctorLinks : patientLinks;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🩺</span>
            <span className="text-xl font-bold text-blue-600">DoctorApp</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((l) => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)}
            {user && user.role === 'patient' && (
              <div className="relative group ml-1">
                <button className="px-3 py-2 rounded-md text-sm font-medium text-purple-600 hover:bg-purple-50 flex items-center gap-1">
                  🤖 AI Tools ▾
                </button>
                <div className="absolute left-0 top-full mt-1 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-2 hidden group-hover:block">
                  {aiLinks.map((l) => (
                    <Link key={l.to} to={l.to} className="block px-4 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-600">{l.label}</Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <Link to={user.role === 'patient' ? '/profile' : `/${user.role}/profile`} className="flex items-center gap-2 hover:opacity-80">
                  {user.avatar
                    ? <img src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                    : <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-sm flex items-center justify-center font-bold">{user.name?.[0]}</div>
                  }
                  <span className="text-sm font-medium text-gray-700">{user.name?.split(' ')[0]}</span>
                </Link>
                <button onClick={handleLogout} className="btn-secondary btn-sm">Logout</button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-secondary btn-sm">Login</Link>
                <Link to="/register" className="btn-primary btn-sm">Sign Up</Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden p-2 rounded-md text-gray-600" onClick={() => setOpen(!open)}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {open ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden pb-4 space-y-1 border-t border-gray-100 pt-3">
            {links.map((l) => <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)}>{l.label}</NavLink>)}
            {user && user.role === 'patient' && aiLinks.map((l) => <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)}>{l.label}</NavLink>)}
            {user
              ? <button onClick={() => { handleLogout(); setOpen(false); }} className="w-full text-left px-3 py-2 text-sm text-red-600">Logout</button>
              : <><Link to="/login" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm text-gray-600">Login</Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="block px-3 py-2 text-sm text-blue-600 font-medium">Sign Up</Link></>
            }
          </div>
        )}
      </div>
    </nav>
  );
}
