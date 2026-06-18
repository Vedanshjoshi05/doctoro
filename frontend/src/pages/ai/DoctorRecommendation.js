import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { aiAPI } from '../../services/api';
import { StarRating } from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export default function DoctorRecommendation() {
  const [sp] = useSearchParams();
  const [form, setForm] = useState({ symptoms: '', speciality: sp.get('speciality') || '', maxFee: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await aiAPI.recommendDoctors(form);
      setResult(data.data);
    } catch { toast.error('Recommendation failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="page-container max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 ai-gradient rounded-2xl flex items-center justify-center text-2xl">🎯</div>
        <div>
          <h1 className="text-2xl font-bold">AI Doctor Recommendation</h1>
          <p className="text-gray-500 text-sm">Find the best doctor matched to your needs</p>
        </div>
      </div>

      <div className="card mb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Describe your symptoms or health concern</label>
            <textarea className="input" rows={3} placeholder="e.g. chest pain and shortness of breath..."
              value={form.symptoms} onChange={e => setForm(f => ({ ...f, symptoms: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Preferred Speciality (optional)</label>
              <input className="input" placeholder="e.g. Cardiologist" value={form.speciality}
                onChange={e => setForm(f => ({ ...f, speciality: e.target.value }))} />
            </div>
            <div>
              <label className="label">Max Fee (₹)</label>
              <input className="input" type="number" placeholder="e.g. 800" value={form.maxFee}
                onChange={e => setForm(f => ({ ...f, maxFee: e.target.value }))} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
            {loading ? <><span className="spinner" /> Finding best matches...</> : '🎯 Get AI Recommendations'}
          </button>
        </form>
      </div>

      {result && (
        <div className="space-y-4 animate-fade-in">
          {result.tip && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
              💡 <strong>AI Tip:</strong> {result.tip}
            </div>
          )}
          {result.suggestedSpeciality && (
            <p className="text-sm text-gray-500">Suggested speciality: <strong className="text-blue-600">{result.suggestedSpeciality}</strong></p>
          )}
          <h3 className="font-semibold text-gray-900">Top Recommended Doctors</h3>
          {result.recommendations?.length === 0
            ? <div className="card text-center py-8 text-gray-500">No matching doctors found. Try adjusting your criteria.</div>
            : result.recommendations?.map((r, i) => {
                const d = r.doctor;
                if (!d) return null;
                return (
                  <div key={i} className="card border-l-4 border-l-purple-500">
                    <div className="flex items-start gap-4">
                      <div className="relative">
                        <img src={d.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(d.user?.name||'Dr')}&background=3b82f6&color=fff&size=60`}
                          alt="" className="w-16 h-16 rounded-xl object-cover" />
                        <div className="absolute -top-2 -right-2 w-7 h-7 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold">#{i+1}</div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold">{d.user?.name}</h3>
                            <p className="text-sm text-blue-600">{d.speciality}</p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="font-bold text-gray-900">₹{d.fees}</p>
                            <div className="flex items-center gap-1 justify-end mt-0.5">
                              <span className="text-xs font-bold text-purple-600">{r.matchScore}%</span>
                              <span className="text-xs text-gray-400">match</span>
                            </div>
                          </div>
                        </div>
                        <StarRating rating={d.averageRating} showCount count={d.numReviews} />
                        <p className="text-xs text-gray-500 mt-1">{d.experience} yrs exp</p>
                        <div className="mt-2 bg-purple-50 rounded-lg p-2 text-xs text-purple-700">{r.reason}</div>
                        {r.highlights?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {r.highlights.map((h, j) => <span key={j} className="badge badge-blue text-xs">{h}</span>)}
                          </div>
                        )}
                        <Link to={`/doctors/${d._id}`} className="btn-primary btn-sm mt-3 inline-flex">View Profile & Book</Link>
                      </div>
                    </div>
                  </div>
                );
              })}
        </div>
      )}
    </div>
  );
}
