
import React, { useState, useEffect } from 'react';
import { BrandDNA, CampaignPlan, AssetBlueprint } from '../types';
import { generateBlueprints } from '../services/geminiService';

interface CreativeBlueprintsProps {
  dna: BrandDNA;
  plan: CampaignPlan;
  onConfirm: (blueprints: AssetBlueprint[]) => void;
  initialData?: AssetBlueprint[];
  onBack: () => void;
}

export const CreativeBlueprints: React.FC<CreativeBlueprintsProps> = ({ dna, plan, onConfirm, initialData, onBack }) => {
  const [blueprints, setBlueprints] = useState<AssetBlueprint[]>(initialData || []);
  const [isLoading, setIsLoading] = useState(!initialData);

  useEffect(() => {
    if (!initialData) {
      generateBlueprints(dna, plan).then(setBlueprints).finally(() => setIsLoading(false));
    }
  }, [dna, plan, initialData]);

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center p-24 bg-white/80 backdrop-blur-xl rounded-3xl border border-white/50 max-w-xl mx-auto shadow-2xl">
      <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-6" />
      <p className="text-xl font-bold text-slate-800">Drafting Blueprints...</p>
      <p className="text-sm text-slate-500 mt-2 font-medium">Creating asset specifications</p>
    </div>
  );

  return (
    <div className="bg-white/80 backdrop-blur-2xl p-8 rounded-3xl border border-white/50 max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 shadow-2xl">
      <div className="flex items-center justify-between mb-8 border-b border-slate-200/50 pb-6">
         <div>
             <h2 className="text-2xl font-black text-slate-900 tracking-tight">Creative Specifications</h2>
             <p className="text-xs text-amber-600 mt-2 font-bold bg-amber-50 w-fit px-2 py-1 rounded border border-amber-100">
                * Text changes or additions can be done in Production page
             </p>
         </div>
         <span className="text-xs font-mono text-slate-400 bg-slate-100 px-3 py-1 rounded-full">Total Assets: {blueprints.length}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {blueprints.map((bp, i) => (
          <div key={i} className="border border-slate-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-indigo-200 transition-all duration-300">
            <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-black uppercase text-indigo-600 tracking-wider flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                {bp.asset_type} Spec #{i+1}
              </span>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Headline Copy</label>
                <input 
                   readOnly
                   className="w-full bg-slate-50 p-3 border border-slate-100 rounded-xl text-sm font-bold text-slate-600 outline-none cursor-default" 
                   value={bp.headline_copy} 
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Subtext / Body</label>
                <textarea 
                   readOnly
                   className="w-full bg-slate-50 p-3 border border-slate-100 rounded-xl text-xs text-slate-500 h-24 resize-none outline-none font-medium cursor-default" 
                   value={bp.subtext_copy} 
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Call to Action</label>
                <input 
                   readOnly
                   className="w-full bg-indigo-50/50 text-indigo-700/70 p-3 border border-indigo-100/50 rounded-xl text-xs font-bold text-center outline-none cursor-default" 
                   value={bp.cta_copy} 
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 mt-4 text-[10px] text-slate-500 border-t border-slate-100">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <strong className="block text-slate-400 uppercase mb-1">Tone</strong> 
                  {bp.tone_guidelines}
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <strong className="block text-slate-400 uppercase mb-1">Accessibility</strong>
                  {bp.accessibility_considerations}
              </div>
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
          onClick={() => onConfirm(blueprints)} 
          className="px-10 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all text-xs uppercase tracking-wider hover:-translate-y-0.5"
        >
          Approve Specs & Produce Assets
        </button>
      </div>
    </div>
  );
};
