import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import Spinner, { StatusBadge, PageHeader, EmptyState } from '../../components/common/Spinner';
import toast from 'react-hot-toast';

// ── AdminDoctors ──────────────────────────────────────────────────────────────
export function AdminDoctors() {
  const [pending, setPending] = useState([]);
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [p, u] = await Promise.all([adminAPI.getPendingDoctors(), adminAPI.getUsers({ role: 'doctor' })]);
      setPending(p.data.data.doctors || []);
      setAll(u.data.data || []);
    } catch { } finally { setLoading(false); }
  };
  useEffect(() => { fetchAll(); }, []);

  const approve = async (id, val) => {
    try { await adminAPI.approveDoctor(id, val); toast.success(val ? 'Doctor approved!' : 'Doctor rejected'); fetchAll(); }
    catch { }
  };
  const remove = async (id) => {
    if (!window.confirm('Remove this doctor?')) return;
    try { await adminAPI.deleteDoctor(id); toast.success('Doctor removed'); fetchAll(); } catch { }
  };

  return (
    <div className="page-container">
      <PageHeader title="Manage Doctors" />
      <div className="flex gap-2 mb-6">
        {['pending','all'].map(t => <button key={t} onClick={() => setTab(t)} className={`btn-sm capitalize ${tab===t?'btn-primary':'btn-secondary'}`}>{t} {t==='pending'?`(${pending.length})`:''}</button>)}
      </div>
      {loading ? <Spinner center /> : (
        <div className="space-y-4">
          {(tab === 'pending' ? pending : all).map((item) => {
            const u = tab === 'pending' ? item.user : item;
            const doctorId = tab === 'pending' ? item._id : null;
            return (
              <div key={item._id} className="card flex items-center gap-4">
                <img src={u?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u?.name||'D')}&background=3b82f6&color=fff`}
                  alt="" className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{u?.name}</p>
                  <p className="text-sm text-gray-500">{u?.email}</p>
                  {tab === 'pending' && <p className="text-xs text-gray-400">Speciality: {item.speciality} · {item.experience} yrs</p>}
                  <p className="text-xs text-gray-400">Joined: {new Date(u?.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2">
                  {tab === 'pending' ? (
                    <>
                      <button onClick={() => approve(doctorId, true)} className="btn-success btn-sm">✅ Approve</button>
                      <button onClick={() => approve(doctorId, false)} className="btn-danger btn-sm">❌ Reject</button>
                    </>
                  ) : (
                    <button onClick={() => remove(item._id)} className="btn-danger btn-sm">Remove</button>
                  )}
                </div>
              </div>
            );
          })}
          {(tab === 'pending' ? pending : all).length === 0 && <EmptyState icon="👨‍⚕️" title={tab === 'pending' ? 'No pending approvals' : 'No doctors found'} message="" />}
        </div>
      )}
    </div>
  );
}

// ── AdminUsers ────────────────────────────────────────────────────────────────
export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetch = async () => {
    setLoading(true);
    try { const { data } = await adminAPI.getUsers({ search, role: 'patient' }); setUsers(data.data || []); }
    catch { } finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, [search]);

  const toggle = async (id) => {
    try { const { data } = await adminAPI.toggleUser(id); toast.success(data.message); fetch(); } catch { }
  };

  return (
    <div className="page-container">
      <PageHeader title="Manage Users" />
      <div className="mb-6"><input className="input max-w-sm" placeholder="Search by name..." value={search} onChange={e => setSearch(e.target.value)} /></div>
      {loading ? <Spinner center /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-gray-500 text-xs">{['Name','Email','Phone','Joined','Status','Actions'].map(h => <th key={h} className="text-left py-3 px-4 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium">{u.name}</td>
                  <td className="py-3 px-4 text-gray-500">{u.email}</td>
                  <td className="py-3 px-4 text-gray-500">{u.phone || '—'}</td>
                  <td className="py-3 px-4 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 px-4"><span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td className="py-3 px-4"><button onClick={() => toggle(u._id)} className={`btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`}>{u.isActive ? 'Deactivate' : 'Activate'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && <div className="text-center py-8 text-gray-500 text-sm">No users found</div>}
        </div>
      )}
    </div>
  );
}

// ── AdminAppointments ─────────────────────────────────────────────────────────
export function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    adminAPI.getAllAppointments({ status: filter }).then(({ data }) => setAppointments(data.data || [])).finally(() => setLoading(false));
  }, [filter]);

  return (
    <div className="page-container">
      <PageHeader title="All Appointments" />
      <div className="flex gap-2 mb-6 flex-wrap">
        {['','pending','confirmed','completed','cancelled'].map(s => <button key={s} onClick={() => setFilter(s)} className={`btn-sm ${filter===s?'btn-primary':'btn-secondary'}`}>{s||'All'}</button>)}
      </div>
      {loading ? <Spinner center /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-gray-500 text-xs">{['Patient','Doctor','Date','Time','Fee','Status'].map(h => <th key={h} className="text-left py-3 px-4 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {appointments.map(a => (
                <tr key={a._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium">{a.patient?.name}</td>
                  <td className="py-3 px-4 text-gray-600">{a.doctor?.user?.name}</td>
                  <td className="py-3 px-4 text-gray-500">{new Date(a.date).toLocaleDateString()}</td>
                  <td className="py-3 px-4 text-gray-500">{a.timeSlot}</td>
                  <td className="py-3 px-4 font-medium">₹{a.fees}</td>
                  <td className="py-3 px-4"><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {appointments.length === 0 && <div className="text-center py-8 text-gray-500 text-sm">No appointments found</div>}
        </div>
      )}
    </div>
  );
}

export default AdminDoctors;
