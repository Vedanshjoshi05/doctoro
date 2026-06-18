import React from 'react';
import { Link } from 'react-router-dom';
import { StarRating } from './Spinner';

export default function DoctorCard({ doctor }) {
  const { user, speciality, experience, fees, averageRating, numReviews, hospital, _id } = doctor;
  return (
    <div className="card-hover flex gap-4">
      <img
        src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Dr')}&background=3b82f6&color=fff&size=80`}
        alt={user?.name}
        className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-gray-900 truncate">{user?.name}</h3>
            <p className="text-sm text-blue-600 font-medium">{speciality}</p>
          </div>
          <span className="badge-green badge text-xs flex-shrink-0">Available</span>
        </div>
        <StarRating rating={averageRating} showCount count={numReviews} />
        <p className="text-xs text-gray-500 mt-1 truncate">🏥 {hospital || 'Private Clinic'}</p>
        <div className="flex items-center justify-between mt-3">
          <div>
            <span className="text-sm text-gray-500">{experience} yrs exp</span>
            <span className="mx-2 text-gray-300">·</span>
            <span className="text-sm font-semibold text-gray-900">₹{fees}</span>
          </div>
          <Link to={`/doctors/${_id}`} className="btn-primary btn-sm">Book Now</Link>
        </div>
      </div>
    </div>
  );
}
