
import React, { useState, useEffect } from 'react';
import { BrandDNA, AssetBlueprint, QualityAudit, PerformanceMetrics } from '../types';
import { auditAndPredict } from '../services/geminiService';

interface QualityPredictionProps {
  dna: BrandDNA;
  blueprints: AssetBlueprint[];
  images?: string[];
  onConfirm: (audit: QualityAudit, performance: PerformanceMetrics) => void;
  onBack: () => void;
}

export const QualityPrediction: React.FC<QualityPredictionProps> = ({ dna, blueprints, images, onConfirm, onBack }) => {
  const [data, setData] = useState<{ audit: QualityAudit, performance: PerformanceMetrics } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    auditAndPredict(dna, blueprints, images).then(setData).finally(() => setIsLoading(false));
  }, [dna, blueprints, images]);

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center p-24 bg-white/80 backdrop-blur-xl rounded-3xl border border-white/50 max-w-xl mx-auto shadow-2xl">
      <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-6" />
      <p className="text-xl font-bold text-slate-800">Running Quality Audit...</p>
      <p className="text-sm text-slate-500 mt-2 font-medium">Checking compliance & predicting performance</p>
    </div>
  );
  
  if (!data) return null;

  // Determine success based on various positive keywords to handle AI variability
  const isPositiveStatus = (status: string) => {
    const s = status.toUpperCase();
    return s === 'PASS' || s.includes('HIGH') || s.includes('GOOD') || s.includes('STRONG') || s.includes('ALIGNMENT') || s === 'APPROVED';
  };

  const isSuccess = isPositiveStatus(data.audit.status);

  return (
    <div className="bg-white/80 backdrop-blur-2xl p-8 rounded-3xl border border-white/50 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-2xl">
      <div className="mb-8 border-b border-slate-200/50 pb-6">
         <h2 className="text-2xl font-black text-slate-900 tracking-tight">Quality Assurance Report</h2>
      </div>
      
      <div className={`p-6 rounded-2xl border mb-8 ${isSuccess ? 'bg-emerald-50/80 border-emerald-100' : 'bg-rose-50/80 border-rose-100'}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-3 h-3 rounded-full ${isSuccess ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          <h3 className={`font-bold uppercase tracking-wider text-sm ${isSuccess ? 'text-emerald-700' : 'text-rose-700'}`}>
             Status: {data.audit.status}
          </h3>
        </div>
        <p className="text-sm text-slate-700 mb-4 font-medium leading-relaxed">{data.audit.explanation}</p>
        {data.audit.proposed_fixes.length > 0 && (
          <div className="space-y-2 bg-white/60 p-4 rounded-xl border border-slate-200/50">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Required Action Items:</span>
            {data.audit.proposed_fixes.map((fix, i) => <div key={i} className="text-xs text-rose-600 font-medium">• {fix}</div>)}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="p-6 bg-white rounded-2xl border border-slate-100 text-center shadow-sm">
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Engagement Probability</label>
          <div className="text-4xl font-black text-indigo-600 tracking-tight">{(data.performance.engagement_likelihood * 100).toFixed(0)}%</div>
        </div>
        <div className="p-6 bg-white rounded-2xl border border-slate-100 text-center shadow-sm">
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">CTR Potential</label>
          <div className="text-xl font-bold text-slate-800">{data.performance.click_through_potential}</div>
        </div>
        <div className="p-6 bg-white rounded-2xl border border-slate-100 text-center shadow-sm">
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2">Recall Strength</label>
          <div className="text-xl font-bold text-slate-800">{data.performance.brand_recall_strength}</div>
        </div>
      </div>

      <div className="p-6 bg-slate-900 rounded-2xl text-white mb-8 shadow-xl shadow-slate-300">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Risk Assessment</h4>
        <div className="space-y-2">
          {data.performance.risks.map((risk, i) => (
             <div key={i} className="flex items-start gap-3 text-sm text-slate-300">
               <span className="text-yellow-500 mt-0.5">⚠️</span> {risk}
             </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between pt-6 border-t border-slate-200/50">
        <button 
          onClick={onBack} 
          className="px-8 py-3 border border-slate-300 text-slate-500 font-bold rounded-xl hover:bg-slate-50 transition-all text-xs uppercase tracking-wider"
        >
          Back
        </button>
        <button 
           onClick={() => onConfirm(data.audit, data.performance)} 
           className="px-10 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all text-xs uppercase tracking-wider hover:-translate-y-0.5"
        >
          Analyze Variations
        </button>
      </div>
    </div>
  );
};
