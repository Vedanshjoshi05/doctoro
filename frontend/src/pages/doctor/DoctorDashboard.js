import React, { useState, useEffect } from 'react';
import { doctorAPI, appointmentAPI } from '../../services/api';
import Spinner, { StatCard, StatusBadge, PageHeader } from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export function DoctorDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorAPI.getDashboard().then(({ data }) => setData(data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner center />;
  if (!data) return null;
  const { stats, todayAppointments } = data;

  return (
    <div className="page-container">
      <PageHeader title="Doctor Dashboard" subtitle={`Welcome back, ${data.doctor?.user?.name || 'Doctor'}`} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="📅" label="Today's Appointments" value={stats.todayAppointments} color="blue" />
        <StatCard icon="🗓️" label="Total Appointments" value={stats.totalAppointments} color="green" />
        <StatCard icon="⏳" label="Pending" value={stats.pendingAppointments} color="yellow" />
        <StatCard icon="💰" label="Total Earnings" value={`₹${stats.totalEarnings}`} color="purple" />
      </div>
      <div className="card">
        <h3 className="font-semibold mb-4">Today's Appointments</h3>
        {todayAppointments?.length === 0
          ? <p className="text-gray-500 text-sm py-4 text-center">No appointments today 🎉</p>
          : <div className="space-y-3">
              {todayAppointments.map((a) => (
                <div key={a._id} className="flex items-center gap-3 py-3 border-b border-gray-100 last:border-0">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600 text-sm flex-shrink-0">
                    {a.patient?.name?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{a.patient?.name}</p>
                    <p className="text-xs text-gray-500">{a.timeSlot} · {a.type}</p>
                    {a.symptoms && <p className="text-xs text-gray-400 truncate">{a.symptoms}</p>}
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              ))}
            </div>}
      </div>
    </div>
  );
}

export function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [modal, setModal] = useState(null);
  const [notes, setNotes] = useState('');
  const [prescription, setPrescription] = useState('');
  const [completing, setCompleting] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try { const { data } = await appointmentAPI.getDoctorAppts({ status: filter }); setAppointments(data.data || []); }
    catch { } finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, [filter]);

  const complete = async () => {
    setCompleting(true);
    try { await appointmentAPI.complete(modal._id, { notes, prescription }); toast.success('Marked as completed'); setModal(null); fetch(); }
    catch { } finally { setCompleting(false); }
  };

  return (
    <div className="page-container max-w-5xl">
      <PageHeader title="My Appointments" />
      <div className="flex gap-2 mb-6 flex-wrap">
        {['','pending','confirmed','completed','cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`btn-sm ${filter===s?'btn-primary':'btn-secondary'}`}>{s||'All'}</button>
        ))}
      </div>
      {loading ? <Spinner center /> : (
        <div className="space-y-4">
          {appointments.map(a => (
            <div key={a._id} className="card flex flex-col sm:flex-row gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-700 text-lg flex-shrink-0">
                {a.patient?.name?.[0]}
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{a.patient?.name}</h3>
                    <p className="text-sm text-gray-500">{a.patient?.email}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                  <span>📅 {new Date(a.date).toDateString()}</span>
                  <span>⏰ {a.timeSlot}</span>
                  <span className="capitalize">🏥 {a.type}</span>
                  <span>{a.isPaid ? '✅ Paid' : '❌ Unpaid'}</span>
                </div>
                {a.symptoms && <p className="text-xs text-gray-500 mt-1">Symptoms: {a.symptoms}</p>}
              </div>
              {a.status === 'confirmed' && (
                <button onClick={() => { setModal(a); setNotes(''); setPrescription(''); }} className="btn-success btn-sm self-start">Complete</button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Complete modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6">
            <h3 className="font-semibold text-lg mb-4">Complete Appointment</h3>
            <p className="text-sm text-gray-500 mb-4">Patient: <strong>{modal.patient?.name}</strong></p>
            <div className="space-y-3">
              <div><label className="label">Doctor Notes</label><textarea className="input" rows={3} placeholder="Diagnosis, findings..." value={notes} onChange={e => setNotes(e.target.value)} /></div>
              <div><label className="label">Prescription</label><textarea className="input" rows={3} placeholder="Medicines, dosage..." value={prescription} onChange={e => setPrescription(e.target.value)} /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal(null)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={complete} disabled={completing} className="btn-success flex-1 justify-center">{completing ? 'Saving...' : 'Mark Complete'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DoctorProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    doctorAPI.getDashboard().then(({ data }) => {
      const d = data.data.doctor;
      setProfile(d);
      setForm({ speciality: d.speciality, experience: d.experience, fees: d.fees, about: d.about || '', hospital: d.hospital || '' });
    }).finally(() => setLoading(false));
  }, []);

  const save = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await doctorAPI.updateProfile(form); toast.success('Profile updated!'); } catch { } finally { setSaving(false); }
  };

  if (loading) return <Spinner center />;
  return (
    <div className="page-container max-w-2xl">
      <PageHeader title="My Doctor Profile" />
      <div className="card">
        <form onSubmit={save} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            {[['Speciality','speciality','text'],['Experience (years)','experience','number'],['Consultation Fee (₹)','fees','number'],['Hospital','hospital','text']].map(([label,key,type]) => (
              <div key={key}><label className="label">{label}</label><input className="input" type={type} value={form[key]||''} onChange={e => setForm(f => ({...f, [key]: e.target.value}))} /></div>
            ))}
          </div>
          <div><label className="label">About</label><textarea className="input" rows={4} placeholder="Describe your expertise..." value={form.about} onChange={e => setForm(f => ({...f, about: e.target.value}))} /></div>
          <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Profile'}</button>
        </form>
      </div>
    </div>
  );
}

export default DoctorDashboard;
