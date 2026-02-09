
import React, { useState, useEffect } from 'react';
import { BrandDNA, MarketAnalysis } from '../types';
import { performMarketAnalysis } from '../services/geminiService';

interface MarketAnalysisProps {
  dna: BrandDNA;
  onConfirm: (analysis: MarketAnalysis) => void;
  initialData?: MarketAnalysis;
  onBack: () => void;
}

export const MarketAnalysisComponent: React.FC<MarketAnalysisProps> = ({ dna, onConfirm, initialData, onBack }) => {
  const [analysis, setAnalysis] = useState<MarketAnalysis | null>(initialData || null);
  const [isLoading, setIsLoading] = useState(!initialData);

  useEffect(() => {
    if (!initialData) {
      performMarketAnalysis(dna)
        .then(setAnalysis)
        .catch(err => {
            console.error(err);
            alert("Failed to analyze market.");
        })
        .finally(() => setIsLoading(false));
    }
  }, [dna, initialData]);

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center p-24 bg-white/80 backdrop-blur-xl rounded-3xl border border-white/50 max-w-xl mx-auto shadow-2xl">
      <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-6" />
      <p className="text-xl font-bold text-slate-800">Scanning Market Data...</p>
      <p className="text-sm text-slate-500 mt-2 font-medium">Identifying competitors & trends via Gemini 3 Pro</p>
    </div>
  );

  if (!analysis) return null;

  return (
    <div className="bg-white/80 backdrop-blur-2xl p-8 rounded-3xl border border-white/50 max-w-6xl mx-auto shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start mb-8 gap-6 border-b border-slate-200/50 pb-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Market Intelligence</h2>
          <p className="text-slate-500 text-sm mt-1 font-medium">Strategic positioning based on live market archetypes.</p>
        </div>
        <div className="bg-slate-900 text-white px-6 py-3 rounded-xl shadow-lg shadow-slate-300">
           <span className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Core Positioning</span>
           <span className="font-bold text-lg leading-tight block">{analysis.market_positioning}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Positioning & Explanation */}
        <div className="p-8 bg-slate-50/50 rounded-2xl border border-slate-100">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Strategy Rationale</h3>
          <p className="text-slate-700 text-sm leading-relaxed mb-6 font-medium">
            {analysis.positioning_explanation}
          </p>
           <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Key Opportunities</h3>
           <ul className="space-y-3">
             {analysis.strategic_opportunities.map((opp, i) => (
               <li key={i} className="flex items-start gap-3 text-sm text-slate-600 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                 <span className="text-emerald-500 font-bold bg-emerald-50 rounded-md px-1.5">↗</span> <span className="font-medium">{opp}</span>
               </li>
             ))}
           </ul>
        </div>

        {/* Competitor Analysis */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Competitor Landscape</h3>
          </div>
          {analysis.competitors.map((comp, i) => (
            <div key={i} className="p-6 bg-white border border-slate-200 rounded-2xl hover:border-indigo-300 hover:shadow-md transition-all">
              <div className="flex justify-between mb-3 border-b border-slate-50 pb-3">
                <h4 className="font-bold text-slate-900 text-base">{comp.name}</h4>
              </div>
              <div className="grid grid-cols-2 gap-6 text-xs">
                <div>
                   <span className="font-bold text-emerald-600 block mb-1 uppercase tracking-wide">Strengths</span>
                   <p className="text-slate-500 leading-relaxed">{comp.strengths}</p>
                </div>
                <div>
                   <span className="font-bold text-rose-500 block mb-1 uppercase tracking-wide">Weaknesses</span>
                   <p className="text-slate-500 leading-relaxed">{comp.weaknesses}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Trends */}
        <div className="lg:col-span-1 p-6 bg-slate-900 text-white rounded-2xl shadow-xl shadow-slate-200">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Active Trends</h3>
          <ul className="space-y-4">
             {analysis.trends.map((trend, i) => (
               <li key={i} className="flex items-start gap-3 group">
                 <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 group-hover:bg-indigo-400 transition-colors"></div>
                 <p className="font-medium text-sm text-slate-300 leading-snug group-hover:text-white transition-colors">{trend}</p>
               </li>
             ))}
           </ul>
        </div>

        {/* Timeline */}
        <div className="lg:col-span-2 p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100">
          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-6">Execution Timeline</h3>
          <div className="flex flex-col gap-3">
             {analysis.suggested_timeline.map((phase, i) => (
               <div key={i} className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-white rounded-xl border border-indigo-100 shadow-sm hover:shadow-md transition-all">
                 <div className="sm:w-28 shrink-0 text-center sm:text-left">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase mb-0.5">{phase.duration}</span>
                    <span className="block font-bold text-indigo-700 text-sm">{phase.phase_name}</span>
                 </div>
                 <div className="h-8 w-px bg-indigo-100 hidden sm:block"></div>
                 <div className="flex-1 text-center sm:text-left">
                    <p className="text-xs text-slate-600 font-medium">{phase.focus}</p>
                 </div>
               </div>
             ))}
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-6 border-t border-slate-200/50">
        <button onClick={onBack} className="px-8 py-3 border border-slate-300 text-slate-500 font-bold rounded-xl hover:bg-slate-50 transition-all text-xs uppercase tracking-wider">Back</button>
        <button 
          onClick={() => onConfirm(analysis)} 
          className="px-10 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all text-xs uppercase tracking-wider"
        >
          Confirm Strategy
        </button>
      </div>
    </div>
  );
};
