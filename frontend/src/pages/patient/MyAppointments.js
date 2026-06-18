// MyAppointments.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { appointmentAPI } from '../../services/api';
import Spinner, { StatusBadge, EmptyState, PageHeader } from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetch = async () => {
    setLoading(true);
    try { const { data } = await appointmentAPI.getMy({ status: filter }); setAppointments(data.data || []); }
    catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [filter]);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try { await appointmentAPI.cancel(id, 'Cancelled by patient'); toast.success('Cancelled'); fetch(); }
    catch { }
  };

  return (
    <div className="page-container max-w-4xl">
      <PageHeader title="My Appointments" subtitle="Manage all your bookings" />
      <div className="flex gap-2 mb-6 flex-wrap">
        {['', 'pending', 'confirmed', 'completed', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>
      {loading ? <Spinner center /> : appointments.length === 0
        ? <EmptyState icon="📅" title="No appointments" message="Book your first appointment with a top doctor."
            action={<Link to="/doctors" className="btn-primary">Find Doctors</Link>} />
        : (
          <div className="space-y-4">
            {appointments.map((a) => (
              <div key={a._id} className="card flex flex-col sm:flex-row gap-4">
                <img src={a.doctor?.user?.avatar || `https://ui-avatars.com/api/?name=Dr&background=3b82f6&color=fff`}
                  alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">{a.doctor?.user?.name}</h3>
                      <p className="text-sm text-blue-600">{a.doctor?.speciality}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                  <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                    <span>📅 {new Date(a.date).toDateString()}</span>
                    <span>⏰ {a.timeSlot}</span>
                    <span>💰 ₹{a.fees}</span>
                    <span className="capitalize">🏥 {a.type}</span>
                  </div>
                  {a.symptoms && <p className="text-xs text-gray-500 mt-1 truncate">Symptoms: {a.symptoms}</p>}
                </div>
                <div className="flex sm:flex-col gap-2">
                  {!a.isPaid && a.status === 'pending' && (
                    <Link to={`/payment/${a._id}`} className="btn-primary btn-sm">Pay Now</Link>
                  )}
                  {['pending', 'confirmed'].includes(a.status) && (
                    <button onClick={() => cancel(a._id)} className="btn-danger btn-sm">Cancel</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
    </div>
  );
}

export default MyAppointments;
