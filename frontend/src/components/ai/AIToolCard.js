import React from 'react';
import { Link } from 'react-router-dom';

const tools = [
  { icon: '🔬', title: 'Symptom Checker',        desc: 'Analyse symptoms & get severity assessment', to: '/ai/symptoms',     color: 'from-red-500 to-orange-500' },
  { icon: '🎯', title: 'Doctor Recommendation',  desc: 'AI-matched doctors based on your condition', to: '/ai/recommend',    color: 'from-blue-500 to-cyan-500' },
  { icon: '📋', title: 'Report Analyzer',         desc: 'Understand medical reports in plain language', to: '/ai/report',    color: 'from-green-500 to-teal-500' },
  { icon: '🤖', title: 'AI Assistant',            desc: 'Chat for appointments, FAQs & health queries', to: '/ai/chat',      color: 'from-purple-500 to-pink-500' },
  { icon: '💊', title: 'Prescription Explainer',  desc: 'Understand medicines, dosage & side effects', to: '/ai/prescription', color: 'from-yellow-500 to-orange-500' },
  { icon: '📊', title: 'Health Dashboard',        desc: 'Personalised insights & risk predictions',   to: '/ai/health',     color: 'from-indigo-500 to-purple-500' },
];

export default function AIToolCard({ compact = false }) {
  if (compact) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {tools.map((t) => (
          <Link key={t.to} to={t.to}
            className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-purple-200 hover:bg-purple-50 transition-all">
            <span className="text-2xl">{t.icon}</span>
            <span className="text-sm font-medium text-gray-700">{t.title}</span>
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {tools.map((t) => (
        <Link key={t.to} to={t.to}
          className="group card-hover overflow-hidden relative">
          <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${t.color}`} />
          <div className="text-3xl mb-3">{t.icon}</div>
          <h3 className="font-semibold text-gray-900 mb-1">{t.title}</h3>
          <p className="text-sm text-gray-500">{t.desc}</p>
          <span className="mt-3 inline-flex text-xs font-medium text-blue-600 group-hover:underline">Try now →</span>
        </Link>
      ))}
    </div>
  );
}
