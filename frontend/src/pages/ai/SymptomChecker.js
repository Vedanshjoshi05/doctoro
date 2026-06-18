import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { aiAPI } from '../../services/api';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

const severityConfig = {
  emergency: { color: 'bg-red-100 border-red-400 text-red-800', icon: '🚨', label: 'EMERGENCY' },
  urgent:    { color: 'bg-orange-100 border-orange-400 text-orange-800', icon: '⚠️', label: 'URGENT' },
  moderate:  { color: 'bg-yellow-100 border-yellow-400 text-yellow-800', icon: '🔶', label: 'MODERATE' },
  mild:      { color: 'bg-green-100 border-green-400 text-green-800', icon: '✅', label: 'MILD' },
};

const likelihoodBadge = { high: 'bg-red-100 text-red-700', medium: 'bg-yellow-100 text-yellow-700', low: 'bg-gray-100 text-gray-600' };

export default function SymptomChecker() {
  const [form, setForm]     = useState({ symptoms: '', age: '', gender: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.symptoms.trim()) return toast.error('Please describe your symptoms');
    setLoading(true);
    try {
      const { data } = await aiAPI.checkSymptoms(form);
      setResult(data.data.analysis);
    } catch { toast.error('AI analysis failed. Please try again.'); }
    finally { setLoading(false); }
  };

  const sev = result && severityConfig[result.severity];

  return (
    <div className="page-container max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 ai-gradient rounded-2xl flex items-center justify-center text-2xl">🔬</div>
        <div>
          <h1 className="text-2xl font-bold">AI Symptom Checker</h1>
          <p className="text-gray-500 text-sm">Powered by AI — not a substitute for professional advice</p>
        </div>
      </div>

      {/* Form */}
      <div className="card mt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Describe your symptoms *</label>
            <textarea className="input" rows={4}
              placeholder="e.g. I have a persistent headache for 3 days, mild fever, and neck stiffness..."
              value={form.symptoms} onChange={e => setForm(f => ({ ...f, symptoms: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Age (optional)</label>
              <input className="input" type="number" placeholder="e.g. 35" value={form.age}
                onChange={e => setForm(f => ({ ...f, age: e.target.value }))} />
            </div>
            <div>
              <label className="label">Gender (optional)</label>
              <select className="select" value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
            {loading ? <><span className="spinner" /> Analysing symptoms...</> : '🔬 Analyse Symptoms'}
          </button>
        </form>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4 mt-6 animate-fade-in">

          {/* Severity Banner */}
          {sev && (
            <div className={`border-2 rounded-xl p-4 flex items-center gap-3 ${sev.color}`}>
              <span className="text-3xl">{sev.icon}</span>
              <div>
                <p className="font-bold text-lg">{sev.label}</p>
                {result.emergencyWarning && <p className="text-sm mt-0.5">{result.emergencyWarning}</p>}
              </div>
            </div>
          )}

          {/* Recommended Speciality */}
          <div className="card border-l-4 border-l-blue-500">
            <p className="text-sm text-gray-500 mb-1">Recommended Doctor Speciality</p>
            <p className="text-xl font-bold text-blue-700">👨‍⚕️ {result.recommendedSpeciality}</p>
            <Link to={`/ai/recommend?speciality=${encodeURIComponent(result.recommendedSpeciality)}`}
              className="btn-primary btn-sm mt-3 inline-flex">Find {result.recommendedSpeciality}s →</Link>
          </div>

          {/* Possible Conditions */}
          <div className="card">
            <h3 className="font-semibold mb-3">Possible Conditions</h3>
            <div className="space-y-3">
              {result.possibleConditions?.map((c, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <span className="text-lg">{i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{c.name}</span>
                      <span className={`badge text-xs ${likelihoodBadge[c.likelihood]}`}>{c.likelihood} likelihood</span>
                    </div>
                    <p className="text-xs text-gray-500">{c.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Red flags */}
          {result.redFlags?.length > 0 && (
            <div className="card border-l-4 border-l-red-500 bg-red-50">
              <h3 className="font-semibold text-red-700 mb-2">⚠️ Red Flags — Seek care immediately if:</h3>
              <ul className="space-y-1">{result.redFlags.map((f, i) => <li key={i} className="text-sm text-red-700 flex gap-2"><span>•</span>{f}</li>)}</ul>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {/* Home Remedies */}
            {result.homeRemedies?.length > 0 && (
              <div className="card">
                <h3 className="font-semibold mb-2">🏠 Home Remedies</h3>
                <ul className="space-y-1">{result.homeRemedies.map((r, i) => <li key={i} className="text-sm text-gray-600 flex gap-2"><span className="text-green-500">✓</span>{r}</li>)}</ul>
              </div>
            )}
            {/* When to see doctor */}
            <div className="card">
              <h3 className="font-semibold mb-2">🩺 When to See a Doctor</h3>
              <p className="text-sm text-gray-600">{result.whenToSeeDoctor}</p>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="bg-gray-50 rounded-xl p-4 text-xs text-gray-500 text-center border border-gray-200">
            ⚕️ {result.disclaimer}
          </div>
        </div>
      )}
    </div>
  );
}
