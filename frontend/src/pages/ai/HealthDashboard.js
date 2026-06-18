import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { aiAPI } from '../../services/api';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

const priorityConfig = {
  high:   { color: 'border-l-red-500 bg-red-50',    badge: 'bg-red-100 text-red-700',    icon: '🔴' },
  medium: { color: 'border-l-yellow-500 bg-yellow-50', badge: 'bg-yellow-100 text-yellow-700', icon: '🟡' },
  low:    { color: 'border-l-green-500 bg-green-50',  badge: 'bg-green-100 text-green-700',  icon: '🟢' },
};
const riskConfig = {
  high:   'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low:    'bg-green-100 text-green-700',
};

export default function HealthDashboard() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const { data: res } = await aiAPI.getHealthInsights();
      setData(res.data.insights);
      setFetched(true);
    } catch { toast.error('Could not load health insights'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchInsights(); }, []);

  if (loading) return (
    <div className="page-container max-w-3xl">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 ai-gradient rounded-2xl flex items-center justify-center text-2xl">📊</div>
        <div><h1 className="text-2xl font-bold">AI Health Dashboard</h1><p className="text-gray-500 text-sm">Personalised health insights</p></div>
      </div>
      <div className="card text-center py-16">
        <Spinner size="lg" center />
        <p className="text-gray-500 mt-4 text-sm">Analysing your health history...</p>
      </div>
    </div>
  );

  return (
    <div className="page-container max-w-4xl">
      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 ai-gradient rounded-2xl flex items-center justify-center text-2xl">📊</div>
          <div>
            <h1 className="text-2xl font-bold">AI Health Dashboard</h1>
            <p className="text-gray-500 text-sm">Personalised insights based on your health history</p>
          </div>
        </div>
        <button onClick={fetchInsights} disabled={loading} className="btn-secondary btn-sm">🔄 Refresh</button>
      </div>

      {!fetched || !data ? (
        <div className="card text-center py-16">
          <div className="text-5xl mb-4">📊</div>
          <h3 className="font-semibold text-gray-900 mb-2">No data yet</h3>
          <p className="text-gray-500 text-sm mb-6">Complete appointments to get personalised health insights</p>
          <Link to="/doctors" className="btn-primary">Find a Doctor</Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Health Score */}
          <div className="card ai-gradient text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm mb-1">Overall Health Score</p>
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-bold">{data.healthScore}</span>
                  <span className="text-purple-200 mb-1">/100</span>
                </div>
                {data.nextCheckup && <p className="text-purple-100 text-sm mt-2">📅 Next checkup: {data.nextCheckup}</p>}
              </div>
              <div className="text-7xl opacity-30">💪</div>
            </div>
            <div className="mt-4 bg-white/20 rounded-full h-3">
              <div className="bg-white rounded-full h-3 transition-all duration-1000" style={{ width: `${data.healthScore}%` }} />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Insights */}
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900">Health Insights</h3>
              {data.insights?.map((ins, i) => {
                const p = priorityConfig[ins.priority] || priorityConfig.low;
                return (
                  <div key={i} className={`card border-l-4 ${p.color}`}>
                    <div className="flex items-start gap-2">
                      <span>{p.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-gray-500">{ins.category}</span>
                          <span className={`badge text-xs ${p.badge}`}>{ins.priority}</span>
                        </div>
                        <p className="text-sm text-gray-700">{ins.insight}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
              {(!data.insights || data.insights.length === 0) && <p className="text-gray-500 text-sm">No insights available yet.</p>}
            </div>

            {/* Risk Factors */}
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900">Risk Factors</h3>
              {data.riskFactors?.map((r, i) => (
                <div key={i} className="card">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">{r.factor}</span>
                    <span className={`badge text-xs ${riskConfig[r.risk]}`}>{r.risk} risk</span>
                  </div>
                  <p className="text-xs text-gray-500">{r.recommendation}</p>
                </div>
              ))}
              {(!data.riskFactors || data.riskFactors.length === 0) && <p className="text-gray-500 text-sm">No risk factors identified.</p>}
            </div>
          </div>

          {/* Recommendations */}
          {data.recommendations?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold mb-3">💡 Personalised Recommendations</h3>
              <div className="grid sm:grid-cols-2 gap-2">
                {data.recommendations.map((r, i) => (
                  <div key={i} className="flex gap-2 bg-blue-50 rounded-lg p-3 text-sm text-blue-800">
                    <span className="text-blue-500 flex-shrink-0">✓</span>{r}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Follow-up Suggestions */}
          {data.followUpSuggestions?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold mb-3">📋 Follow-up Suggestions</h3>
              <ul className="space-y-2">
                {data.followUpSuggestions.map((s, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-600"><span className="text-orange-500">→</span>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {/* CTA */}
          <div className="card bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h3 className="font-semibold text-gray-900">Ready to take action?</h3>
              <p className="text-sm text-gray-500">Book a consultation based on your health insights</p>
            </div>
            <div className="flex gap-3">
              <Link to="/ai/symptoms" className="btn-secondary btn-sm">Check Symptoms</Link>
              <Link to="/doctors" className="btn-primary btn-sm">Find a Doctor</Link>
            </div>
          </div>

          <div className="text-xs text-gray-500 text-center p-3 bg-gray-50 rounded-xl border border-gray-200">
            ⚕️ {data.disclaimer || 'AI health insights are for informational purposes only. Always consult a qualified healthcare professional.'}
          </div>
        </div>
      )}
    </div>
  );
}
