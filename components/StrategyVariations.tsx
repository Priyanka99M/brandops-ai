
import React, { useState, useEffect } from 'react';
import { BrandDNA, CampaignPlan, StrategyVariation } from '../types';
import { generateVariations } from '../services/geminiService';

interface StrategyVariationsProps {
  dna: BrandDNA;
  plan: CampaignPlan;
  onConfirm: (variations: StrategyVariation[], bestId: number) => void;
  onBack: () => void;
}

export const StrategyVariations: React.FC<StrategyVariationsProps> = ({ dna, plan, onConfirm, onBack }) => {
  const [variations, setVariations] = useState<StrategyVariation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number>(0);

  useEffect(() => {
    generateVariations(dna, plan).then(v => {
      setVariations(v);
      if (v.length > 0) setSelectedId(v[0].variation_id);
    }).finally(() => setIsLoading(false));
  }, [dna, plan]);

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center p-24 bg-white/80 backdrop-blur-xl rounded-3xl border border-white/50 max-w-xl mx-auto shadow-2xl">
      <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-6" />
      <p className="text-xl font-bold text-slate-800">Simulating Scenarios...</p>
      <p className="text-sm text-slate-500 mt-2 font-medium">Computing optimal strategy paths</p>
    </div>
  );

  return (
    <div className="bg-white/80 backdrop-blur-2xl p-8 rounded-3xl border border-white/50 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-2xl">
      <div className="mb-8 border-b border-slate-200/50 pb-6">
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Scenario Planning</h2>
        <p className="text-slate-500 text-sm mt-1 font-medium">Select the optimal execution path based on predicted outcomes.</p>
      </div>
      
      <div className="space-y-4">
        {variations.map((v) => (
          <div 
            key={v.variation_id} 
            onClick={() => setSelectedId(v.variation_id)}
            className={`p-6 rounded-2xl border-2 transition-all cursor-pointer group ${selectedId === v.variation_id ? 'border-indigo-600 bg-indigo-50/50 shadow-md' : 'border-slate-100 hover:border-indigo-200 bg-white hover:shadow-sm'}`}
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className={`font-bold ${selectedId === v.variation_id ? 'text-indigo-800' : 'text-slate-800'}`}>Scenario {v.variation_id}</h3>
              {selectedId === v.variation_id && <span className="text-[10px] font-bold bg-indigo-600 text-white px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">Recommended</span>}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-4 font-medium">{v.variation_summary}</p>
            <div className={`p-3 rounded-lg text-xs font-semibold flex items-center gap-2 ${selectedId === v.variation_id ? 'bg-white text-indigo-700 border border-indigo-100' : 'bg-slate-50 text-slate-500'}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              Projected Impact: {v.predicted_performance}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between pt-8 mt-4 border-t border-slate-200/50">
        <button 
          onClick={onBack} 
          className="px-8 py-3 border border-slate-300 text-slate-500 font-bold rounded-xl hover:bg-slate-50 transition-all text-xs uppercase tracking-wider"
        >
          Back
        </button>
        <button 
           onClick={() => onConfirm(variations, selectedId)} 
           className="px-10 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all text-xs uppercase tracking-wider hover:-translate-y-0.5"
        >
          Generate Final Ops Report
        </button>
      </div>
    </div>
  );
};
