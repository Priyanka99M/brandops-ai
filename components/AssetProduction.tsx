
import React, { useState } from 'react';
import { BrandDNA, AssetBlueprint, ProductionAsset } from '../types';
import { generateHighResImage, generateVeoVideo, generateEmailBody, editImage } from '../services/geminiService';

interface AssetProductionProps {
  dna: BrandDNA;
  blueprints: AssetBlueprint[];
  onConfirm: (assets: ProductionAsset[]) => void;
  initialAssets?: ProductionAsset[];
  onBack: () => void;
}

export const AssetProduction: React.FC<AssetProductionProps> = ({ dna, blueprints, onConfirm, initialAssets, onBack }) => {
  const [assets, setAssets] = useState<ProductionAsset[]>(() => {
     if (initialAssets && initialAssets.length === blueprints.length) {
         return initialAssets;
     }
     return blueprints.map((_, i) => ({ blueprintIndex: i }));
  });
  
  const [loadingMap, setLoadingMap] = useState<Record<number, boolean>>({});
  const [refinePrompts, setRefinePrompts] = useState<Record<number, string>>({});

  const generateSingle = async (idx: number, refinement?: string) => {
    setLoadingMap(prev => ({ ...prev, [idx]: true }));
    const bp = blueprints[idx];
    try {
      let imageUrl: string | undefined;
      let videoUrl: string | undefined;
      let emailBody: string | undefined;

      // Ensure lowercase comparison to catch 'Reel' or 'reel' or 'Reels'
      if (bp.asset_type.toLowerCase().includes('reel')) {
        videoUrl = await generateVeoVideo(dna, bp, refinement);
      } else {
        imageUrl = await generateHighResImage(dna, bp, refinement);
      }

      if (bp.asset_type === 'email') {
        emailBody = await generateEmailBody(dna, bp, refinement);
      }

      setAssets(prev => {
        const next = [...prev];
        next[idx] = { ...next[idx], imageUrl, videoUrl, emailBody };
        return next;
      });
    } catch (error) {
      console.error(error);
      alert(`Failed to produce ${bp.asset_type}.`);
    } finally {
      setLoadingMap(prev => ({ ...prev, [idx]: false }));
    }
  };

  const refineSingle = async (idx: number) => {
    const prompt = refinePrompts[idx];
    const asset = assets[idx];
    
    setLoadingMap(prev => ({ ...prev, [idx]: true }));
    try {
      if (!prompt || !prompt.trim()) {
        await generateSingle(idx);
      } else {
        if (asset.imageUrl) {
          const url = await editImage(asset.imageUrl, prompt);
          setAssets(prev => {
            const next = [...prev];
            next[idx] = { ...next[idx], imageUrl: url };
            return next;
          });
        } else {
          await generateSingle(idx, prompt);
        }
      }
      setRefinePrompts(prev => ({ ...prev, [idx]: '' }));
    } catch (error) {
      console.error(error);
      alert("Refinement failed.");
    } finally {
      setLoadingMap(prev => ({ ...prev, [idx]: false }));
    }
  };

  const downloadAsset = (asset: ProductionAsset, type: string, index: number) => {
    const link = document.createElement('a');
    if (type === 'email' && asset.emailBody) {
        const blob = new Blob([asset.emailBody], { type: 'text/plain' });
        link.href = URL.createObjectURL(blob);
        link.download = `email_variant_${index + 1}.txt`;
    } else if (asset.videoUrl) {
        link.href = asset.videoUrl;
        link.download = `video_asset_${index + 1}.mp4`;
    } else if (asset.imageUrl) {
        link.href = asset.imageUrl;
        link.download = `image_asset_${index + 1}.png`;
    } else {
        return;
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isAllGenerated = assets.every(a => !!a.imageUrl || !!a.videoUrl);
  const isAnyLoading = Object.values(loadingMap).some(v => v);

  const getDimensionLabel = (type: string) => {
    switch(type) {
      case 'reel': return '1080x1920 (9:16)';
      case 'post': return '1080x1080 (1:1)';
      case 'email':
      case 'landing page': return '1920x1080 (16:9)';
      default: return 'Custom';
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-2xl p-8 rounded-3xl border border-white/50 max-w-6xl mx-auto shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8 border-b border-slate-200/50 pb-6">
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Production Floor</h2>
        <p className="text-slate-500 text-sm mt-1 font-medium">High-fidelity asset generation pipeline.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        {blueprints.map((bp, i) => (
          <div key={i} className="bg-white rounded-2xl overflow-hidden border border-slate-200 flex flex-col shadow-lg hover:shadow-xl transition-shadow">
            <div className="relative aspect-video bg-slate-100">
              {loadingMap[i] ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/5 backdrop-blur-sm z-10">
                  <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3" />
                  <p className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest animate-pulse">
                    Rendering...
                  </p>
                </div>
              ) : assets[i].videoUrl ? (
                <div className="relative w-full h-full group">
                    <video src={assets[i].videoUrl} controls className="w-full h-full object-cover" />
                    <button 
                        onClick={() => downloadAsset(assets[i], 'reel', i)}
                        className="absolute top-2 right-2 p-2 bg-slate-900/80 hover:bg-black rounded text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    </button>
                </div>
              ) : assets[i].imageUrl ? (
                <div className="relative w-full h-full group">
                    <img src={assets[i].imageUrl} className="w-full h-full object-cover" />
                    <button 
                        onClick={() => downloadAsset(assets[i], 'image', i)}
                        className="absolute top-2 right-2 p-2 bg-slate-900/80 hover:bg-black rounded text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    </button>
                </div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                   <button onClick={() => generateSingle(i)} className="px-6 py-2 bg-white border border-slate-300 rounded-lg shadow-sm text-slate-600 hover:text-indigo-600 hover:border-indigo-300 transition-all text-xs font-bold uppercase tracking-wider hover:shadow-md">
                     Initialize Render
                   </button>
                </div>
              )}
            </div>

            <div className="p-4 bg-white flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-bold text-white bg-slate-800 px-2 py-0.5 rounded uppercase tracking-wide">{bp.asset_type}</span>
                <span className="text-[10px] font-mono text-slate-400">{getDimensionLabel(bp.asset_type)}</span>
              </div>
              
              <div className="mb-4 flex-1">
                <h4 className="text-sm font-bold text-slate-900 leading-tight mb-2 line-clamp-2">{bp.headline_copy}</h4>
                {assets[i].emailBody && (
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded text-xs text-slate-600 h-24 overflow-y-auto relative group">
                    <p className="whitespace-pre-wrap">{assets[i].emailBody}</p>
                    <button 
                        onClick={() => downloadAsset(assets[i], 'email', i)}
                        className="absolute top-1 right-1 p-1 bg-white border border-slate-200 rounded hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    </button>
                  </div>
                )}
              </div>

              {(assets[i].imageUrl || assets[i].videoUrl) && (
                <div className="flex gap-2 pt-3 border-t border-slate-100">
                  <input 
                    type="text"
                    autoComplete="off"
                    placeholder="Refine prompt..."
                    className="flex-1 text-xs p-2 bg-slate-50 border border-slate-200 rounded outline-none focus:border-indigo-400 text-slate-800 font-medium"
                    value={refinePrompts[i] || ''}
                    onChange={(e) => setRefinePrompts(prev => ({ ...prev, [i]: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !loadingMap[i]) refineSingle(i);
                    }}
                  />
                  <button 
                    disabled={loadingMap[i]}
                    onClick={() => refineSingle(i)}
                    className={`px-3 py-2 rounded text-white transition-colors shadow-sm ${
                      loadingMap[i] ? 'bg-slate-300' : 
                      (!refinePrompts[i] || refinePrompts[i].trim() === '') ? 'bg-orange-500 hover:bg-orange-600' : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {(!refinePrompts[i] || refinePrompts[i].trim() === '') ? (
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                        ) : (
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        )}
                     </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between pt-6 border-t border-slate-200/50">
        <button onClick={onBack} className="px-8 py-3 border border-slate-300 text-slate-500 font-bold rounded-xl hover:bg-slate-50 transition-all text-xs uppercase tracking-wider">Back</button>
        <button 
          disabled={!isAllGenerated || isAnyLoading}
          onClick={() => onConfirm(assets)} 
          className="px-10 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:bg-slate-300 disabled:shadow-none transition-all text-xs uppercase tracking-wider hover:-translate-y-0.5"
        >
          Proceed to QA Audit
        </button>
      </div>
    </div>
  );
};
