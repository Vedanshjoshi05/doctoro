import React from 'react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../common/Spinner';
import { formatDate, avatarUrl } from '../../utils/helpers';

export default function AppointmentCard({ appointment, onCancel }) {
  const { _id, doctor, date, timeSlot, status, fees, type, isPaid, symptoms } = appointment;
  const docUser = doctor?.user;

  return (
    <div className="card flex flex-col sm:flex-row gap-4 hover:shadow-md transition-shadow">
      <img
        src={docUser?.avatar || avatarUrl(docUser?.name)}
        alt={docUser?.name}
        className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-gray-900">{docUser?.name}</h3>
            <p className="text-sm text-blue-600">{doctor?.speciality}</p>
          </div>
          <StatusBadge status={status} />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-gray-500">
          <span>📅 {formatDate(date)}</span>
          <span>⏰ {timeSlot}</span>
          <span>💰 ₹{fees}</span>
          <span className="capitalize">🏥 {type}</span>
          <span>{isPaid ? '✅ Paid' : '❌ Unpaid'}</span>
        </div>
        {symptoms && (
          <p className="text-xs text-gray-400 mt-1 truncate">Symptoms: {symptoms}</p>
        )}
      </div>
      <div className="flex sm:flex-col gap-2 flex-shrink-0">
        {!isPaid && status === 'pending' && (
          <Link to={`/payment/${_id}`} className="btn-primary btn-sm">Pay Now</Link>
        )}
        {['pending', 'confirmed'].includes(status) && (
          <button onClick={() => onCancel?.(_id)} className="btn-danger btn-sm">Cancel</button>
        )}
      </div>
    </div>
  );
}
