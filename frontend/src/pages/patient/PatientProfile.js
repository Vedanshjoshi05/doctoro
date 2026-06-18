import React, { useState } from 'react';
import { userAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export default function PatientProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name||'', phone: user?.phone||'', gender: user?.gender||'', bloodGroup: user?.bloodGroup||'' });
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('profile');

  const save = async (e) => {
    e.preventDefault(); setSaving(true);
    try { const { data } = await userAPI.updateProfile(form); updateUser(data.data.user); toast.success('Profile updated!'); }
    catch { } finally { setSaving(false); }
  };

  const uploadAvatar = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const fd = new FormData(); fd.append('avatar', file);
    try { const { data } = await userAPI.uploadAvatar(fd); updateUser({ avatar: data.data.avatar }); toast.success('Avatar updated!'); }
    catch { }
  };

  return (
    <div className="page-container max-w-2xl">
      <PageHeader title="My Profile" />
      <div className="flex gap-1 border-b border-gray-200 mb-6">
        {['profile', 'security'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors capitalize ${tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}>{t}</button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="card">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <img src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name||'U')}&background=3b82f6&color=fff&size=80`}
                alt="" className="w-20 h-20 rounded-full object-cover" />
              <label className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-1.5 cursor-pointer hover:bg-blue-700">
                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 13l6-6m-1 8H7a2 2 0 01-2-2v-4l9-9 4 4-9 9z" /></svg>
                <input type="file" className="hidden" accept="image/*" onChange={uploadAvatar} />
              </label>
            </div>
            <div>
              <p className="font-semibold text-gray-900">{user?.name}</p>
              <p className="text-sm text-gray-500">{user?.email}</p>
              <span className="badge-blue badge text-xs mt-1">Patient</span>
            </div>
          </div>
          <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
            {[['Name', 'name', 'text'], ['Phone', 'phone', 'tel']].map(([label, key, type]) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input className="input" type={type} value={form[key]} onChange={e => setForm(f => ({...f, [key]: e.target.value}))} />
              </div>
            ))}
            <div>
              <label className="label">Gender</label>
              <select className="select" value={form.gender} onChange={e => setForm(f => ({...f, gender: e.target.value}))}>
                <option value="">Select</option>
                {['male','female','other'].map(g => <option key={g} value={g} className="capitalize">{g}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Blood Group</label>
              <select className="select" value={form.bloodGroup} onChange={e => setForm(f => ({...f, bloodGroup: e.target.value}))}>
                <option value="">Select</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Changes'}</button>
            </div>
          </form>
        </div>
      )}

      {tab === 'security' && (
        <ChangePasswordForm />
      )}
    </div>
  );
}

function ChangePasswordForm() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return toast.error('Passwords do not match');
    setLoading(true);
    try { await userAPI.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword }); toast.success('Password changed!'); setForm({ currentPassword:'', newPassword:'', confirm:'' }); }
    catch { } finally { setLoading(false); }
  };
  return (
    <div className="card">
      <h3 className="font-semibold mb-4">Change Password</h3>
      <form onSubmit={save} className="space-y-4">
        {[['Current Password','currentPassword'],['New Password','newPassword'],['Confirm New Password','confirm']].map(([label,key]) => (
          <div key={key}><label className="label">{label}</label><input className="input" type="password" value={form[key]} onChange={e => setForm(f => ({...f, [key]: e.target.value}))} required /></div>
        ))}
        <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Saving...' : 'Update Password'}</button>
      </form>
    </div>
  );
}
