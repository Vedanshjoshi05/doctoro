import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doctorAPI, appointmentAPI } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export default function BookAppointment() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [type, setType] = useState('in-person');
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    doctorAPI.getById(doctorId).then(({ data }) => setDoctor(data.data.doctor)).finally(() => setLoading(false));
    const today = new Date(); today.setDate(today.getDate() + 1);
    setSelectedDate(today.toISOString().split('T')[0]);
  }, [doctorId]);

  useEffect(() => {
    if (!selectedDate) return;
    setSlotsLoading(true);
    setSelectedSlot('');
    doctorAPI.getSlots(doctorId, selectedDate).then(({ data }) => setSlots(data.data.slots || [])).finally(() => setSlotsLoading(false));
  }, [selectedDate, doctorId]);

  const handleBook = async () => {
    if (!selectedSlot) return toast.error('Please select a time slot');
    setBooking(true);
    try {
      const { data } = await appointmentAPI.book({ doctorId, date: selectedDate, timeSlot: selectedSlot, type, symptoms });
      toast.success('Appointment booked! Proceed to payment.');
      navigate(`/payment/${data.data.appointment._id}`);
    } catch { } finally { setBooking(false); }
  };

  // Min date: tomorrow, max: 30 days
  const minDate = new Date(); minDate.setDate(minDate.getDate() + 1);
  const maxDate = new Date(); maxDate.setDate(maxDate.getDate() + 30);

  if (loading) return <Spinner center />;
  if (!doctor) return null;

  const { user: u, speciality, fees } = doctor;

  return (
    <div className="page-container max-w-3xl">
      <h1 className="section-title">Book Appointment</h1>

      {/* Doctor mini card */}
      <div className="card mb-6 flex items-center gap-4">
        <img src={u?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u?.name||'Dr')}&background=3b82f6&color=fff`}
          alt="" className="w-16 h-16 rounded-xl object-cover" />
        <div className="flex-1">
          <h3 className="font-semibold">{u?.name}</h3>
          <p className="text-sm text-blue-600">{speciality}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-gray-900">₹{fees}</p>
          <p className="text-xs text-gray-500">Consultation fee</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-5">
          {/* Date picker */}
          <div className="card">
            <label className="label">Select Date</label>
            <input type="date" className="input" value={selectedDate}
              min={minDate.toISOString().split('T')[0]}
              max={maxDate.toISOString().split('T')[0]}
              onChange={e => setSelectedDate(e.target.value)} />
          </div>

          {/* Appointment type */}
          <div className="card">
            <label className="label">Appointment Type</label>
            <div className="grid grid-cols-3 gap-2">
              {[['in-person', '🏥', 'In Person'], ['video', '📹', 'Video'], ['phone', '📞', 'Phone']].map(([val, icon, label]) => (
                <button key={val} type="button" onClick={() => setType(val)}
                  className={`py-2 px-3 rounded-lg border-2 text-xs font-medium transition-all ${type === val ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200'}`}>
                  {icon}<br />{label}
                </button>
              ))}
            </div>
          </div>

          {/* Symptoms */}
          <div className="card">
            <label className="label">Symptoms / Reason (optional)</label>
            <textarea className="input" rows={3} placeholder="Describe your symptoms..."
              value={symptoms} onChange={e => setSymptoms(e.target.value)} />
          </div>
        </div>

        {/* Slot selection */}
        <div className="card">
          <label className="label">Available Time Slots</label>
          {slotsLoading ? <Spinner center /> : slots.length === 0
            ? <div className="text-center py-8 text-gray-500 text-sm">No slots available on this date</div>
            : (
              <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                {slots.map(slot => (
                  <button key={slot} onClick={() => setSelectedSlot(slot)}
                    className={`py-2 px-3 text-xs rounded-lg border-2 font-medium transition-all ${
                      selectedSlot === slot ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-blue-200'
                    }`}>
                    {slot}
                  </button>
                ))}
              </div>
            )}
        </div>
      </div>

      {/* Summary + confirm */}
      {selectedSlot && (
        <div className="card mt-6 bg-blue-50 border-blue-200">
          <h3 className="font-semibold mb-3 text-blue-900">Appointment Summary</h3>
          <div className="grid grid-cols-2 gap-y-2 text-sm">
            <span className="text-gray-600">Doctor:</span><span className="font-medium">{u?.name}</span>
            <span className="text-gray-600">Date:</span><span className="font-medium">{new Date(selectedDate).toDateString()}</span>
            <span className="text-gray-600">Time:</span><span className="font-medium">{selectedSlot}</span>
            <span className="text-gray-600">Type:</span><span className="font-medium capitalize">{type}</span>
            <span className="text-gray-600">Fees:</span><span className="font-bold text-blue-700">₹{fees}</span>
          </div>
          <button onClick={handleBook} disabled={booking} className="btn-primary w-full justify-center mt-4">
            {booking ? <><span className="spinner" /> Booking...</> : '✅ Confirm & Pay'}
          </button>
        </div>
      )}
    </div>
  );
}
