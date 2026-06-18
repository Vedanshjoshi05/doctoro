import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doctorAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Spinner, { StarRating, StatusBadge } from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export default function DoctorDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);
  const [tab, setTab] = useState('about');

  useEffect(() => {
    doctorAPI.getById(id).then(({ data }) => setDoctor(data.data.doctor)).finally(() => setLoading(false));
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to review');
    setSubmitting(true);
    try {
      await doctorAPI.addReview(id, review);
      toast.success('Review submitted!');
      const { data } = await doctorAPI.getById(id);
      setDoctor(data.data.doctor);
    } catch { } finally { setSubmitting(false); }
  };

  if (loading) return <Spinner center />;
  if (!doctor) return <div className="page-container text-center py-20 text-gray-500">Doctor not found</div>;

  const { user: u, speciality, experience, fees, averageRating, numReviews, about, hospital, hospitalAddress, availability, reviews, degree, languages } = doctor;

  return (
    <div className="page-container max-w-5xl">
      {/* Profile header */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-6">
          <img src={u?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u?.name || 'Dr')}&background=3b82f6&color=fff&size=120`}
            alt={u?.name} className="w-28 h-28 rounded-2xl object-cover flex-shrink-0" />
          <div className="flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{u?.name}</h1>
                <p className="text-blue-600 font-medium">{speciality}</p>
                <p className="text-gray-500 text-sm mt-1">{degree?.join(', ')} · {experience} years experience</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">₹{fees}</p>
                <p className="text-sm text-gray-500">Consultation fee</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 mt-3">
              <StarRating rating={averageRating} size="md" showCount count={numReviews} />
              <span className="text-gray-400">|</span>
              <span className="text-sm text-gray-500">🏥 {hospital}</span>
              {languages && <span className="text-sm text-gray-500">🗣️ {languages.join(', ')}</span>}
            </div>
            <div className="flex gap-3 mt-4">
              {user?.role === 'patient'
                ? <Link to={`/book/${id}`} className="btn-primary">📅 Book Appointment</Link>
                : !user && <Link to="/login" className="btn-primary">Login to Book</Link>}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 mb-6">
        {['about', 'availability', 'reviews'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors capitalize ${tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'about' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-semibold mb-3 text-gray-900">About</h3>
            <p className="text-gray-600 text-sm leading-relaxed">{about || 'No description available.'}</p>
            {hospitalAddress && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
                📍 {[hospitalAddress.street, hospitalAddress.city, hospitalAddress.state].filter(Boolean).join(', ')}
              </div>
            )}
          </div>
          <div className="card">
            <h3 className="font-semibold mb-3 text-gray-900">Quick Stats</h3>
            <div className="space-y-3">
              {[['🎓', 'Qualification', degree?.join(', ')], ['⭐', 'Rating', `${averageRating}/5 (${numReviews} reviews)`], ['💼', 'Experience', `${experience} years`], ['💰', 'Fees', `₹${fees}`]].map(([icon, label, val]) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-gray-500">{icon} {label}</span>
                  <span className="font-medium text-gray-900">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'availability' && (
        <div className="card">
          <h3 className="font-semibold mb-4">Weekly Schedule</h3>
          <div className="space-y-2">
            {availability?.filter(a => a.isAvailable).map((a) => (
              <div key={a.day} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <span className="font-medium text-gray-700 w-32">{a.day}</span>
                <span className="text-sm text-gray-600">{a.startTime} – {a.endTime}</span>
                <span className="badge-green badge">{60/(a.slotDuration||30)*( (parseInt(a.endTime)-parseInt(a.startTime))||8 )} slots</span>
              </div>
            ))}
            {!availability?.some(a => a.isAvailable) && <p className="text-gray-500 text-sm">No availability set</p>}
          </div>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="space-y-4">
          {user?.role === 'patient' && (
            <div className="card">
              <h3 className="font-semibold mb-4">Write a Review</h3>
              <form onSubmit={submitReview} className="space-y-3">
                <div>
                  <label className="label">Rating</label>
                  <div className="flex gap-2">
                    {[1,2,3,4,5].map(n => (
                      <button type="button" key={n} onClick={() => setReview(r => ({...r, rating: n}))}
                        className={`text-2xl transition-transform hover:scale-110 ${n <= review.rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label">Comment</label>
                  <textarea className="input" rows={3} placeholder="Share your experience..."
                    value={review.comment} onChange={e => setReview(r => ({...r, comment: e.target.value}))} />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary btn-sm">{submitting ? 'Submitting...' : 'Submit Review'}</button>
              </form>
            </div>
          )}
          {reviews?.length === 0
            ? <div className="card text-center py-8 text-gray-500">No reviews yet. Be the first!</div>
            : reviews?.map((r, i) => (
              <div key={i} className="card">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
                    {r.patient?.name?.[0] || 'P'}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{r.patient?.name || 'Patient'}</span>
                      <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                    <StarRating rating={r.rating} size="sm" />
                    <p className="text-sm text-gray-600 mt-1">{r.comment}</p>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
