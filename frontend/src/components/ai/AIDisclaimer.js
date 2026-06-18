import React from 'react';

export default function AIDisclaimer({ className = '' }) {
  return (
    <div className={`flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 ${className}`}>
      <span className="text-base flex-shrink-0">⚕️</span>
      <p>
        <strong>Medical Disclaimer:</strong> AI-generated insights are for informational purposes only
        and do not constitute medical advice. Always consult a qualified healthcare professional for
        diagnosis and treatment.
      </p>
    </div>
  );
}
