
import React, { useState } from 'react';
import { BrandDNA } from '../types';
import { extractBrandDNA } from '../services/geminiService';

interface BrandIntakeProps {
  onConfirm: (dna: BrandDNA) => void;
  initialData?: BrandDNA;
}

export const BrandIntake: React.FC<BrandIntakeProps> = ({ onConfirm, initialData }) => {
  const [description, setDescription] = useState('');
  const [extractedDNA, setExtractedDNA] = useState<BrandDNA | null>(initialData || null);
  const [isLoading, setIsLoading] = useState(false);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'logo' | 'productImage' | 'moodBoard') => {
    if (e.target.files && e.target.files[0] && extractedDNA) {
      const base64 = await fileToBase64(e.target.files[0]);
      setExtractedDNA({ ...extractedDNA, [field]: base64 });
    }
  };

  const handleExtract = async () => {
    if (!description.trim()) return;
    setIsLoading(true);
    try {
      const dna = await extractBrandDNA(description);
      setExtractedDNA(dna);
    } catch (error) {
      alert('Extraction failed. Please be more descriptive.');
    } finally {
      setIsLoading(false);
    }
  };

  if (extractedDNA) {
    return (
      <div className="bg-white/80 backdrop-blur-2xl p-8 rounded-3xl shadow-2xl border border-white/50 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-between items-center mb-8 border-b border-slate-200/50 pb-6">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Brand DNA Extraction</h2>
            <p className="text-slate-500 text-sm mt-1 font-medium">Review and calibrate the AI-extracted brand identity.</p>
          </div>
          <button onClick={() => setExtractedDNA(null)} className="text-xs font-bold text-indigo-600 hover:text-indigo-700 uppercase tracking-wide px-4 py-2 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">Reset / Edit Prompt</button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Core Identity */}
          <div className="lg:col-span-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Brand Name</label>
                <input 
                  className="w-full p-3 bg-white/50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none font-bold transition-all" 
                  value={extractedDNA.name} 
                  onChange={e => setExtractedDNA({...extractedDNA, name: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tone of Voice</label>
                <input 
                  className="w-full p-3 bg-white/50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none font-medium transition-all" 
                  value={extractedDNA.tone} 
                  onChange={e => setExtractedDNA({...extractedDNA, tone: e.target.value})} 
                />
              </div>
            </div>

            <div className="space-y-2">
               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Brand Voice Description</label>
               <textarea 
                  className="w-full p-3 bg-white/50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all h-24 resize-none font-medium" 
                  value={extractedDNA.brand_voice} 
                  onChange={e => setExtractedDNA({...extractedDNA, brand_voice: e.target.value})} 
               />
            </div>

            <div className="space-y-2">
               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Target Audience</label>
               <textarea 
                  className="w-full p-3 bg-white/50 border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all h-20 resize-none font-medium" 
                  value={extractedDNA.target_audience} 
                  onChange={e => setExtractedDNA({...extractedDNA, target_audience: e.target.value})} 
               />
            </div>

             <div className="grid grid-cols-2 gap-6">
              <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-3">Core Values</label>
                <div className="flex flex-wrap gap-2">{extractedDNA.values.map((v, i) => <span key={i} className="px-3 py-1 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-lg shadow-sm">{v}</span>)}</div>
              </div>
              <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-3">Visual Style</label>
                <div className="flex flex-wrap gap-2">{extractedDNA.visual_constraints.map((v, i) => <span key={i} className="px-3 py-1 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-lg shadow-sm">{v}</span>)}</div>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Assets */}
          <div className="lg:col-span-4 space-y-4">
             <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">Visual Assets</h3>
             
             {[
               { label: 'Brand Logo', field: 'logo' as const, val: extractedDNA.logo },
               { label: 'Key Product', field: 'productImage' as const, val: extractedDNA.productImage },
               { label: 'Mood / Vibe', field: 'moodBoard' as const, val: extractedDNA.moodBoard }
             ].map((asset, idx) => (
                <div key={idx} className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">{asset.label}</label>
                  <div className="relative h-32 bg-white/50 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center overflow-hidden hover:border-indigo-400 transition-colors group cursor-pointer hover:bg-white/80">
                    {asset.val ? (
                      <img src={asset.val} className="h-full w-full object-contain" alt={asset.label} />
                    ) : (
                      <div className="text-center">
                        <svg className="w-6 h-6 text-slate-300 mx-auto mb-1 group-hover:text-indigo-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                        <span className="text-[10px] text-slate-400 group-hover:text-indigo-500 font-bold transition-colors">Upload File</span>
                      </div>
                    )}
                    <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => handleFileUpload(e, asset.field)} />
                  </div>
                </div>
             ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200/50 flex justify-end">
          <button 
            onClick={() => onConfirm(extractedDNA)} 
            className="px-10 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-indigo-500/30 transition-all text-sm uppercase tracking-wide hover:-translate-y-0.5"
          >
            Confirm Identity & Proceed
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/80 backdrop-blur-2xl p-12 rounded-3xl shadow-2xl border border-white/50 max-w-3xl mx-auto mt-10">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-3">Initialize Brand Ops</h2>
        <p className="text-slate-500 text-lg font-medium">Enter the raw brand context. Our AI will structure the operational DNA.</p>
      </div>
      
      <div className="space-y-6">
        <textarea 
          className="w-full h-48 p-6 border border-slate-200 rounded-2xl bg-white/50 text-slate-900 placeholder-slate-400 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all resize-none text-lg leading-relaxed shadow-inner" 
          placeholder="e.g. 'We are Apex Gear, a high-performance athletic wear brand for urban runners. Our goal is to launch the new NightRunner reflective jacket series. We value speed, safety, and minimalist design...'" 
          value={description} 
          onChange={e => setDescription(e.target.value)} 
        />
        
        <div className="flex justify-center">
          <button 
            disabled={isLoading || !description.trim()} 
            onClick={handleExtract} 
            className="w-full md:w-auto px-12 py-4 bg-indigo-600 text-white font-bold rounded-xl disabled:bg-slate-200 disabled:text-slate-400 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 text-lg hover:-translate-y-0.5"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Processing DNA...</span>
              </>
            ) : (
              'Extract Brand DNA'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
