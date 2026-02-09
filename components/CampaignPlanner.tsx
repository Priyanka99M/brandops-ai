
import React, { useState, useEffect } from 'react';
import { BrandDNA, CampaignPlan, CampaignAsset, MarketAnalysis } from '../types';
import { planStrategy, refineStrategy } from '../services/geminiService';

interface CampaignPlannerProps {
  dna: BrandDNA;
  marketAnalysis?: MarketAnalysis;
  onConfirm: (plan: CampaignPlan) => void;
  initialData?: CampaignPlan;
  onBack: () => void;
}

export const CampaignPlanner: React.FC<CampaignPlannerProps> = ({ dna, marketAnalysis, onConfirm, initialData, onBack }) => {
  const [plan, setPlan] = useState<CampaignPlan | null>(initialData || null);
  const [isLoading, setIsLoading] = useState(!initialData);
  const [refineText, setRefineText] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  useEffect(() => {
    if (!initialData) {
      planStrategy(dna, marketAnalysis).then(setPlan).finally(() => setIsLoading(false));
    }
  }, [dna, marketAnalysis, initialData]);

  const handleRemoveAsset = (index: number) => {
    if (!plan) return;
    const newAssets = [...plan.assets];
    newAssets.splice(index, 1);
    setPlan({ ...plan, assets: newAssets });
  };

  const handleRefineWithAI = async () => {
    if (!plan || !refineText.trim()) return;
    setIsRefining(true);
    try {
      const refinedPlan = await refineStrategy(dna, plan, refineText);
      setPlan(refinedPlan);
      setRefineText('');
    } catch (error) {
      // Logic handled in geminiService
    } finally {
      setIsRefining(false);
    }
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center p-24 bg-white/80 backdrop-blur-xl rounded-3xl border border-white/50 max-w-xl mx-auto shadow-2xl">
      <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-6" />
      <p className="text-xl font-bold text-slate-800">Synthesizing Strategy...</p>
      <p className="text-sm text-slate-500 mt-2 font-medium">Aligning assets with market analysis</p>
    </div>
  );

  if (!plan) return null;

  return (
    <div className="bg-white/80 backdrop-blur-2xl p-8 rounded-3xl border border-white/50 max-w-5xl mx-auto shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      {isRefining && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-md z-50 flex flex-col items-center justify-center rounded-3xl transition-all">
           <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-6" />
           <h3 className="text-xl font-black text-slate-900">Refining Plan...</h3>
           <p className="text-slate-500 font-medium">Gemini is adjusting the strategy based on your input.</p>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 border-b border-slate-200/50 pb-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Campaign Strategy</h2>
          <p className="text-slate-500 text-sm mt-1 font-medium">Define the tactical assets for execution.</p>
          <p className="text-xs text-amber-600 mt-2 font-bold bg-amber-50 w-fit px-2 py-1 rounded border border-amber-100">
             * Text changes or additions can be done in Production page
          </p>
        </div>
        <div className="px-4 py-2 bg-slate-100 rounded-lg text-slate-600 font-mono text-xs border border-slate-200">
          ID: <span className="font-bold text-slate-900">{dna.name.replace(/\s/g, '_').toUpperCase()}</span>
        </div>
      </div>

      <div className="mb-8">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Campaign Theme</label>
        <input 
          className="w-full bg-slate-50/50 border border-slate-200 text-xl font-bold text-slate-900 p-4 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none shadow-sm transition-all" 
          value={plan.campaign_theme} 
          onChange={e => setPlan({...plan, campaign_theme: e.target.value})} 
          placeholder="Campaign Theme Name"
        />
      </div>

      {/* Asset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {plan.assets.map((asset, i) => (
          <div key={i} className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-indigo-400 hover:shadow-lg transition-all group relative">
            <button 
              onClick={() => handleRemoveAsset(i)}
              className="absolute top-4 right-4 text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
              title="Delete asset"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wide rounded-md border border-indigo-100">
                {asset.asset_type}
              </span>
              <div className="h-px bg-slate-100 flex-1"></div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Messaging Angle</label>
                <textarea 
                  readOnly
                  className="w-full p-3 bg-slate-100/50 border border-slate-200 rounded-xl text-sm font-medium text-slate-500 outline-none resize-none h-20 cursor-default" 
                  value={asset.messaging_angle} 
                />
              </div>
              
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Objective</label>
                <input 
                  readOnly
                  className="w-full p-3 bg-slate-100/50 border border-slate-200 rounded-xl text-xs text-slate-500 outline-none font-medium cursor-default" 
                  value={asset.goal} 
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* AI Refinement Section */}
      <div className="p-6 bg-slate-900 rounded-2xl shadow-xl shadow-slate-300/50 mb-8">
        <div className="flex items-center gap-2 mb-3">
           <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
           <h3 className="text-sm font-bold text-white uppercase tracking-wider">AI Strategist</h3>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input 
            placeholder="Command adjustments (e.g. 'Add 2 viral reels for Gen Z')..."
            className="flex-1 p-4 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 outline-none transition-all text-sm font-medium"
            value={refineText}
            onChange={(e) => setRefineText(e.target.value)}
          />
          <button 
            disabled={isRefining || !refineText.trim()}
            onClick={handleRefineWithAI}
            className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 text-xs uppercase tracking-wide hover:shadow-lg hover:shadow-indigo-500/20"
          >
            Execute
          </button>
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
          onClick={() => onConfirm(plan)} 
          className="px-10 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all text-xs uppercase tracking-wider hover:-translate-y-0.5"
        >
          Generate Blueprints
        </button>
      </div>
    </div>
  );
};
