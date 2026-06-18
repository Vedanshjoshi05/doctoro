import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { appointmentAPI, paymentAPI } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export default function PaymentPage() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    appointmentAPI.getById(appointmentId).then(({ data }) => setAppointment(data.data.appointment)).finally(() => setLoading(false));
  }, [appointmentId]);

  const loadRazorpay = () => new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  const handlePayment = async () => {
    setPaying(true);
    try {
      const loaded = await loadRazorpay();
      if (!loaded) { toast.error('Payment gateway failed to load'); return; }

      const { data } = await paymentAPI.createOrder(appointmentId);
      const { orderId, amount, currency, keyId } = data.data;

      const options = {
        key: keyId,
        amount, currency,
        name: 'DoctorApp',
        description: `Appointment with ${appointment.doctor?.user?.name}`,
        order_id: orderId,
        handler: async (response) => {
          try {
            await paymentAPI.verify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              appointmentId,
            });
            toast.success('Payment successful! Appointment confirmed. 🎉');
            navigate('/appointments');
          } catch { toast.error('Payment verification failed'); }
        },
        prefill: { name: appointment.patient?.name, email: appointment.patient?.email, contact: appointment.patient?.phone },
        theme: { color: '#2563eb' },
      };

      new window.Razorpay(options).open();
    } catch { } finally { setPaying(false); }
  };

  if (loading) return <Spinner center />;
  if (!appointment) return null;

  const { doctor, date, timeSlot, fees, type, status } = appointment;

  return (
    <div className="page-container max-w-lg">
      <h1 className="section-title">Complete Payment</h1>
      <div className="card mb-6">
        <h3 className="font-semibold mb-4 text-gray-900">Appointment Details</h3>
        <div className="flex items-center gap-3 mb-4">
          <img src={doctor?.user?.avatar || `https://ui-avatars.com/api/?name=Dr&background=3b82f6&color=fff`}
            alt="" className="w-12 h-12 rounded-xl object-cover" />
          <div>
            <p className="font-semibold">{doctor?.user?.name}</p>
            <p className="text-sm text-blue-600">{doctor?.speciality}</p>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          {[['📅 Date', new Date(date).toDateString()], ['⏰ Time', timeSlot], ['🏥 Type', type], ['✅ Status', status]].map(([label, val]) => (
            <div key={label} className="flex justify-between">
              <span className="text-gray-500">{label}</span>
              <span className="font-medium capitalize">{val}</span>
            </div>
          ))}
          <div className="divider" />
          <div className="flex justify-between text-base font-bold">
            <span>Total Amount</span>
            <span className="text-blue-600">₹{fees}</span>
          </div>
        </div>
      </div>

      {appointment.isPaid
        ? <div className="card bg-green-50 border-green-200 text-center py-8">
            <div className="text-4xl mb-2">✅</div>
            <p className="font-semibold text-green-700">Already Paid</p>
          </div>
        : (
          <div className="card">
            <h3 className="font-semibold mb-4">Payment Options</h3>
            <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm text-gray-600">
              <p>🔒 Secured by <strong>Razorpay</strong></p>
              <p className="mt-1">Pay with UPI, Credit/Debit card, Net Banking, or Wallets</p>
            </div>
            <button onClick={handlePayment} disabled={paying} className="btn-primary w-full justify-center py-3 text-base">
              {paying ? <><span className="spinner" /> Processing...</> : `💳 Pay ₹${fees} Now`}
            </button>
          </div>
        )}
    </div>
  );
}
