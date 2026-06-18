import React, { useState } from 'react';
import { aiAPI } from '../../services/api';
import toast from 'react-hot-toast';

const statusStyles = {
  normal:     'bg-green-100 text-green-700 border-green-300',
  abnormal:   'bg-red-100 text-red-700 border-red-300',
  borderline: 'bg-yellow-100 text-yellow-700 border-yellow-300',
};
const assessmentConfig = {
  normal:            { icon: '✅', color: 'bg-green-50 border-green-300 text-green-800', label: 'All Normal' },
  needs_attention:   { icon: '⚠️', color: 'bg-yellow-50 border-yellow-300 text-yellow-800', label: 'Needs Attention' },
  concerning:        { icon: '🚨', color: 'bg-red-50 border-red-300 text-red-800', label: 'Concerning — See Doctor' },
};

export default function ReportAnalyzer() {
  const [reportText, setReportText] = useState('');
  const [reportType, setReportType] = useState('Blood Test');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reportText.trim()) return toast.error('Please paste your report text');
    setLoading(true);
    try {
      const { data } = await aiAPI.analyzeReport({ reportText, reportType });
      setResult(data.data.analysis);
    } catch { toast.error('Report analysis failed'); }
    finally { setLoading(false); }
  };

  const assess = result && assessmentConfig[result.overallAssessment];

  return (
    <div className="page-container max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 ai-gradient rounded-2xl flex items-center justify-center text-2xl">📋</div>
        <div>
          <h1 className="text-2xl font-bold">AI Medical Report Analyzer</h1>
          <p className="text-gray-500 text-sm">Understand your medical reports in plain language</p>
        </div>
      </div>

      <div className="card mb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Report Type</label>
            <select className="select" value={reportType} onChange={e => setReportType(e.target.value)}>
              {['Blood Test', 'Urine Test', 'X-Ray', 'MRI', 'ECG', 'Thyroid Panel', 'Lipid Panel', 'Liver Function Test', 'Kidney Function Test', 'Other'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Paste Report Text *</label>
            <textarea className="input font-mono text-sm" rows={8}
              placeholder={`Paste your medical report here...\n\nExample:\nHaemoglobin: 10.2 g/dL (Normal: 12-16)\nWBC: 11,000 /µL (Normal: 4,000-11,000)\nPlatelets: 180,000 /µL (Normal: 150,000-400,000)...`}
              value={reportText} onChange={e => setReportText(e.target.value)} required />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
            {loading ? <><span className="spinner" /> Analysing report...</> : '📋 Analyse Report'}
          </button>
        </form>
      </div>

      {result && (
        <div className="space-y-4 animate-fade-in">
          {/* Overall Assessment */}
          {assess && (
            <div className={`border-2 rounded-xl p-4 flex items-center gap-3 ${assess.color}`}>
              <span className="text-3xl">{assess.icon}</span>
              <div>
                <p className="font-bold text-lg">{assess.label}</p>
                {result.followUpNeeded && <p className="text-sm mt-0.5">Follow-up recommended · Urgency: <strong>{result.urgency}</strong></p>}
              </div>
            </div>
          )}

          {/* Summary */}
          <div className="card">
            <h3 className="font-semibold mb-2">📄 Plain Language Summary</h3>
            <p className="text-gray-700 text-sm leading-relaxed">{result.summary}</p>
          </div>

          {/* Abnormal Values */}
          {result.abnormalValues?.length > 0 && (
            <div className="card border-l-4 border-l-red-500">
              <h3 className="font-semibold text-red-700 mb-3">⚠️ Abnormal Values</h3>
              <div className="space-y-3">
                {result.abnormalValues.map((v, i) => (
                  <div key={i} className="bg-red-50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm">{v.parameter}</span>
                      <span className="font-bold text-red-600 text-sm">{v.value}</span>
                    </div>
                    <p className="text-xs text-red-600 mb-1">⚠️ {v.concern}</p>
                    <p className="text-xs text-gray-600">💡 {v.recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Parameters */}
          {result.keyFindings?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold mb-3">📊 All Parameters</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-gray-500 text-xs">
                      {['Parameter', 'Your Value', 'Normal Range', 'Status', 'Note'].map(h => <th key={h} className="text-left py-2 px-3 font-medium">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {result.keyFindings.map((f, i) => (
                      <tr key={i} className="border-b border-gray-50">
                        <td className="py-2.5 px-3 font-medium">{f.parameter}</td>
                        <td className="py-2.5 px-3 font-mono">{f.value}</td>
                        <td className="py-2.5 px-3 text-gray-500 text-xs">{f.normalRange}</td>
                        <td className="py-2.5 px-3">
                          <span className={`badge border text-xs ${statusStyles[f.status] || 'bg-gray-100 text-gray-600'}`}>{f.status}</span>
                        </td>
                        <td className="py-2.5 px-3 text-xs text-gray-500">{f.explanation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold mb-2">💡 Recommendations</h3>
              <ul className="space-y-1">{result.recommendations.map((r, i) => <li key={i} className="text-sm text-gray-600 flex gap-2"><span className="text-blue-500">→</span>{r}</li>)}</ul>
            </div>
          )}

          <div className="bg-gray-50 rounded-xl p-3 text-xs text-gray-500 text-center border border-gray-200">
            ⚕️ {result.disclaimer}
          </div>
        </div>
      )}
    </div>
  );
}
