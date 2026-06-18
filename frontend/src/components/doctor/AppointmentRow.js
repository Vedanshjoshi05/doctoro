import React from 'react';
import { StatusBadge } from '../common/Spinner';
import { formatDate } from '../../utils/helpers';

export default function AppointmentRow({ appointment, onComplete }) {
  const { patient, date, timeSlot, type, status, isPaid, symptoms } = appointment;
  return (
    <div className="card flex flex-col sm:flex-row gap-4">
      <div className="w-11 h-11 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-700 text-sm flex-shrink-0">
        {patient?.name?.[0]}
      </div>
      <div className="flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-semibold">{patient?.name}</p>
            <p className="text-xs text-gray-400">{patient?.email}</p>
          </div>
          <StatusBadge status={status} />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
          <span>📅 {formatDate(date)}</span>
          <span>⏰ {timeSlot}</span>
          <span className="capitalize">{type}</span>
          <span>{isPaid ? '✅ Paid' : '❌ Unpaid'}</span>
        </div>
        {symptoms && <p className="text-xs text-gray-400 mt-1 truncate">Symptoms: {symptoms}</p>}
      </div>
      {status === 'confirmed' && (
        <button onClick={() => onComplete?.(appointment)} className="btn-success btn-sm self-start">
          ✓ Complete
        </button>
      )}
    </div>
  );
}
