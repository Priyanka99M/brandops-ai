
import React from 'react';
import { AppState } from '../types';

interface FinalSummaryProps {
  state: AppState;
  onReset: () => void;
  onBack: () => void;
}

export const FinalSummary: React.FC<FinalSummaryProps> = ({ state, onReset, onBack }) => {
  const { brandDNA, campaignPlan, blueprints, qualityAudit, performancePrediction, variations, bestVariationId } = state;
  const bestVariation = variations?.find(v => v.variation_id === bestVariationId);

  return (
    <div className="bg-white/90 backdrop-blur-2xl p-10 rounded-3xl shadow-2xl border border-white/50 max-w-6xl mx-auto animate-in zoom-in duration-500">
      <div className="flex justify-between items-start border-b border-slate-200/50 pb-8 mb-8">
        <div>
           <div className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 rounded-md text-[10px] font-bold uppercase tracking-widest mb-3">
             Execution Ready
           </div>
           <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">BrandOps Executive Summary</h1>
           <p className="text-slate-500 mt-2 text-sm font-medium">Campaign: {campaignPlan?.campaign_theme} // {brandDNA?.name}</p>
        </div>
        <div className="text-right">
           <div className="text-xs font-mono text-slate-400 uppercase">Generated via BrandOps AI</div>
           <div className="text-xs font-mono text-slate-400 uppercase">{new Date().toLocaleDateString()}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-200/50 pb-2">Asset Manifest</h3>
            <div className="grid grid-cols-1 gap-4">
              {blueprints?.map((bp, i) => (
                <div key={i} className="p-4 border border-slate-200 rounded-2xl bg-slate-50/50 flex flex-col md:flex-row gap-4 items-start">
                  <div className="bg-slate-200 text-slate-600 px-2 py-1 rounded text-[10px] font-bold uppercase w-fit shrink-0">
                     {bp.asset_type}
                  </div>
                  <div>
                     <h4 className="text-sm font-bold text-slate-800 leading-snug">{bp.headline_copy}</h4>
                     <p className="text-xs text-slate-500 mt-1">{bp.subtext_copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100">
            <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-3">Strategic Rationale</h3>
            <p className="text-sm text-indigo-800 leading-relaxed mb-4 font-medium">
              Selected <strong>Variation #{bestVariationId}</strong> for maximum impact:
            </p>
            <div className="text-sm font-medium text-indigo-900 bg-white p-4 rounded-xl border border-indigo-50 italic">
              "{bestVariation?.variation_summary}"
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <div className="p-6 bg-slate-900 rounded-2xl text-white shadow-xl shadow-slate-400/50">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Projected Metrics</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-end border-b border-slate-800 pb-4">
                <span className="text-sm font-medium text-slate-300">Engagement</span>
                <span className="text-3xl font-black text-emerald-400">{(performancePrediction?.engagement_likelihood! * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between items-end border-b border-slate-800 pb-4">
                <span className="text-sm font-medium text-slate-300">CTR Rating</span>
                <span className="text-lg font-bold text-white">{performancePrediction?.click_through_potential}</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-sm font-medium text-slate-300">Audit Status</span>
                <span className={`text-xs font-bold px-2 py-1 rounded ${qualityAudit?.status === 'PASS' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                  {qualityAudit?.status}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Identity Lock</h3>
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Audience</span>
                <p className="text-xs font-semibold text-slate-800 leading-snug">{brandDNA?.target_audience}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Voice</span>
                <p className="text-xs font-semibold text-slate-800 leading-snug">{brandDNA?.brand_voice}</p>
              </div>
            </div>
          </div>

          <button onClick={() => window.print()} className="w-full py-4 bg-slate-800 text-white font-bold rounded-xl shadow-lg hover:bg-slate-900 transition-all text-xs uppercase tracking-widest hover:-translate-y-0.5">
             Print / Export PDF
          </button>
          
          <div className="grid grid-cols-2 gap-3">
            <button onClick={onBack} className="py-3 border border-slate-300 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all text-xs uppercase tracking-wider">Back</button>
            <button onClick={onReset} className="py-3 border border-indigo-200 text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-all text-xs uppercase tracking-wider">New Ops</button>
          </div>
        </div>
      </div>
    </div>
  );
};
