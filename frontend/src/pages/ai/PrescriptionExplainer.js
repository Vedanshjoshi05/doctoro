import React, { useState } from 'react';
import { aiAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function PrescriptionExplainer() {
  const [form, setForm] = useState({ prescription: '', patientAge: '', conditions: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.prescription.trim()) return toast.error('Please enter prescription details');
    setLoading(true);
    try {
      const { data } = await aiAPI.explainPrescription(form);
      setResult(data.data.explanation);
      setExpanded(0);
    } catch { toast.error('Could not explain prescription'); }
    finally { setLoading(false); }
  };

  return (
    <div className="page-container max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 ai-gradient rounded-2xl flex items-center justify-center text-2xl">💊</div>
        <div>
          <h1 className="text-2xl font-bold">AI Prescription Explainer</h1>
          <p className="text-gray-500 text-sm">Understand your medicines in simple language</p>
        </div>
      </div>

      <div className="card mb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Prescription Details *</label>
            <textarea className="input font-mono text-sm" rows={5}
              placeholder={`Paste prescription text here...\n\nExample:\n1. Tab. Amoxicillin 500mg - 1-0-1 x 5 days\n2. Tab. Ibuprofen 400mg - 1-1-1 after food x 3 days\n3. Syp. Benadryl 10ml - 0-0-1 at night`}
              value={form.prescription} onChange={e => setForm(f => ({ ...f, prescription: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Patient Age</label>
              <input className="input" type="number" placeholder="e.g. 35" value={form.patientAge}
                onChange={e => setForm(f => ({ ...f, patientAge: e.target.value }))} />
            </div>
            <div>
              <label className="label">Existing Conditions</label>
              <input className="input" placeholder="e.g. diabetes, hypertension" value={form.conditions}
                onChange={e => setForm(f => ({ ...f, conditions: e.target.value }))} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
            {loading ? <><span className="spinner" /> Explaining medicines...</> : '💊 Explain My Prescription'}
          </button>
        </form>
      </div>

      {result && (
        <div className="space-y-4 animate-fade-in">
          {result.drugInteractions?.length > 0 && (
            <div className="card border-l-4 border-l-orange-500 bg-orange-50">
              <h3 className="font-semibold text-orange-700 mb-2">⚠️ Drug Interactions Detected</h3>
              <ul className="space-y-1">{result.drugInteractions.map((d, i) => <li key={i} className="text-sm text-orange-700">• {d}</li>)}</ul>
            </div>
          )}

          <h3 className="font-semibold text-gray-900">Medicines Explained</h3>
          {result.medicines?.map((m, i) => (
            <div key={i} className="card">
              <button className="w-full flex items-center justify-between gap-3" onClick={() => setExpanded(expanded === i ? null : i)}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">💊</div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">{m.name}</p>
                    <p className="text-xs text-gray-500">{m.genericName} · {m.purpose}</p>
                  </div>
                </div>
                <span className="text-gray-400 text-lg">{expanded === i ? '▲' : '▼'}</span>
              </button>

              {expanded === i && (
                <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[['🎯 Purpose', m.purpose], ['💉 Dosage', m.dosageExplained], ['⏰ Timing', m.timing], ['📅 Duration', m.duration]].map(([label, val]) => val && (
                      <div key={label} className="bg-gray-50 rounded-lg p-3">
                        <p className="text-xs text-gray-500 mb-0.5">{label}</p>
                        <p className="text-sm font-medium text-gray-800">{val}</p>
                      </div>
                    ))}
                  </div>

                  {m.commonSideEffects?.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Common Side Effects</p>
                      <div className="flex flex-wrap gap-1">
                        {m.commonSideEffects.map((s, j) => <span key={j} className="badge badge-yellow text-xs">{s}</span>)}
                      </div>
                    </div>
                  )}
                  {m.seriousSideEffects?.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-red-600 mb-1">⚠️ Serious Side Effects — Contact doctor if:</p>
                      <ul className="space-y-0.5">{m.seriousSideEffects.map((s, j) => <li key={j} className="text-xs text-red-600">• {s}</li>)}</ul>
                    </div>
                  )}
                  {m.importantWarnings?.length > 0 && (
                    <div className="bg-yellow-50 rounded-lg p-3">
                      <p className="text-sm font-medium text-yellow-700 mb-1">⚠️ Important Warnings</p>
                      <ul className="space-y-0.5">{m.importantWarnings.map((w, j) => <li key={j} className="text-xs text-yellow-700">• {w}</li>)}</ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {result.generalTips?.length > 0 && (
            <div className="card bg-blue-50 border-blue-200">
              <h3 className="font-semibold text-blue-800 mb-2">💡 General Tips</h3>
              <ul className="space-y-1">{result.generalTips.map((t, i) => <li key={i} className="text-sm text-blue-700 flex gap-2"><span>✓</span>{t}</li>)}</ul>
            </div>
          )}

          {result.followUpDate && (
            <div className="card flex items-center gap-3 bg-green-50 border-green-200">
              <span className="text-2xl">📅</span>
              <div><p className="font-medium text-green-800">Follow-up Date</p><p className="text-sm text-green-700">{result.followUpDate}</p></div>
            </div>
          )}

          <div className="text-xs text-gray-500 text-center p-3 bg-gray-50 rounded-xl border border-gray-200">
            ⚕️ {result.disclaimer}
          </div>
        </div>
      )}
    </div>
  );
}
