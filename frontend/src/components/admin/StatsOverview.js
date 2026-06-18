import React from 'react';
import { StatCard } from '../common/Spinner';

export default function StatsOverview({ stats }) {
  if (!stats) return null;
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard icon="👥" label="Total Patients"       value={stats.totalUsers}                              color="blue" />
      <StatCard icon="👨‍⚕️" label="Active Doctors"      value={stats.totalDoctors}                            color="green" />
      <StatCard icon="📅" label="Total Appointments"   value={stats.totalAppointments}                       color="yellow" />
      <StatCard icon="💰" label="Total Revenue"        value={`₹${stats.totalRevenue?.toLocaleString()}`}   color="purple" />
      <StatCard icon="🗓️" label="Today's Appointments" value={stats.todayAppointments}                       color="blue" />
      <StatCard icon="📈" label="Monthly Revenue"      value={`₹${stats.monthlyRevenue?.toLocaleString()}`} color="green" />
      <StatCard icon="⏳" label="Pending Doctors"      value={stats.pendingDoctors}                          color="yellow" sub="Awaiting approval" />
      <StatCard icon="⭐" label="Avg Doctor Rating"    value={stats.avgRating || '—'}                        color="purple" />
    </div>
  );
}
