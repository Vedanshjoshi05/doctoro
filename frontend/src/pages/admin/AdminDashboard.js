import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Spinner, { StatCard, PageHeader } from '../../components/common/Spinner';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(({ data }) => setData(data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner center />;
  if (!data) return null;

  const { stats, appointmentsByStatus, recentAppointments, revenueTrend } = data;

  const pieData = appointmentsByStatus.map((s) => ({ name: s._id, value: s.count }));
  const barData = revenueTrend.map((r) => ({
    month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][r._id.month - 1],
    revenue: (r.revenue / 100).toFixed(0),
    count: r.count,
  }));

  return (
    <div className="page-container">
      <PageHeader title="Admin Dashboard" subtitle="Platform overview and analytics" />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="👥" label="Total Patients" value={stats.totalUsers} color="blue" />
        <StatCard icon="👨‍⚕️" label="Active Doctors" value={stats.totalDoctors} color="green" />
        <StatCard icon="📅" label="Total Appointments" value={stats.totalAppointments} color="yellow" />
        <StatCard icon="💰" label="Total Revenue" value={`₹${stats.totalRevenue?.toLocaleString()}`} color="purple" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon="🗓️" label="Today's Appointments" value={stats.todayAppointments} color="blue" />
        <StatCard icon="📈" label="Monthly Revenue" value={`₹${stats.monthlyRevenue?.toLocaleString()}`} color="green" />
        <StatCard icon="⏳" label="Pending Doctors" value={stats.pendingDoctors} color="yellow" sub="Awaiting approval" />
        <div className="card flex items-center gap-3">
          <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-xl">🚨</div>
          <div><p className="text-xs text-gray-500">Pending Approvals</p>
            <Link to="/admin/doctors" className="text-blue-600 text-sm font-medium hover:underline">Review now →</Link></div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue trend */}
        <div className="card lg:col-span-2">
          <h3 className="font-semibold mb-4">Revenue Trend (Last 6 months)</h3>
          {barData.length > 0
            ? <ResponsiveContainer width="100%" height={200}>
                <BarChart data={barData}>
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => [`₹${v}`, 'Revenue']} />
                  <Bar dataKey="revenue" fill="#3b82f6" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            : <p className="text-center text-gray-400 py-8 text-sm">No revenue data yet</p>}
        </div>

        {/* Appointments by status */}
        <div className="card">
          <h3 className="font-semibold mb-4">Appointments by Status</h3>
          {pieData.length > 0
            ? <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({name, percent}) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            : <p className="text-center text-gray-400 py-8 text-sm">No data yet</p>}
        </div>
      </div>

      {/* Recent appointments */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Recent Appointments</h3>
          <Link to="/admin/appointments" className="text-blue-600 text-sm hover:underline">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-100 text-gray-500 text-xs">{['Patient','Doctor','Date','Status'].map(h => <th key={h} className="text-left py-2 px-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {recentAppointments.map(a => (
                <tr key={a._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-3 font-medium">{a.patient?.name}</td>
                  <td className="py-3 px-3 text-gray-600">{a.doctor?.user?.name}</td>
                  <td className="py-3 px-3 text-gray-500">{new Date(a.date).toLocaleDateString()}</td>
                  <td className="py-3 px-3"><span className={`badge badge-${a.status === 'confirmed'?'blue':a.status==='completed'?'green':a.status==='cancelled'?'red':'yellow'}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
