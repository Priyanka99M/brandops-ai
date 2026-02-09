
import React, { useState } from 'react';
import { 
  AppStep, 
  AppState, 
  BrandDNA, 
  CampaignPlan, 
  AssetBlueprint, 
  QualityAudit, 
  PerformanceMetrics, 
  StrategyVariation,
  ProductionAsset,
  MarketAnalysis
} from './types';
import { StepIndicator } from './components/StepIndicator';
import { BrandIntake } from './components/BrandIntake';
import { MarketAnalysisComponent } from './components/MarketAnalysis';
import { CampaignPlanner } from './components/CampaignPlanner';
import { CreativeBlueprints } from './components/CreativeBlueprints';
import { AssetProduction } from './components/AssetProduction';
import { QualityPrediction } from './components/QualityPrediction';
import { StrategyVariations } from './components/StrategyVariations';
import { FinalSummary } from './components/FinalSummary';
import { ApiKeyGuard } from './components/ApiKeyGuard';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    currentStep: AppStep.BRAND_DNA
  });

  const [maxStepReached, setMaxStepReached] = useState<AppStep>(AppStep.BRAND_DNA);

  const stepOrder = [
    AppStep.BRAND_DNA,
    AppStep.MARKET_ANALYSIS,
    AppStep.CAMPAIGN_STRATEGY,
    AppStep.CREATIVE_BLUEPRINTS,
    AppStep.ASSET_PRODUCTION,
    AppStep.QUALITY_PREDICTION,
    AppStep.STRATEGY_VARIATIONS,
    AppStep.FINAL_RECOMMENDATION
  ];

  const updateStep = (newStep: AppStep) => {
    setState(prev => ({ ...prev, currentStep: newStep }));
    const currentIndex = stepOrder.indexOf(newStep);
    const maxIndex = stepOrder.indexOf(maxStepReached);
    if (currentIndex > maxIndex) {
      setMaxStepReached(newStep);
    }
  };

  const handleBack = () => {
    const currentIndex = stepOrder.indexOf(state.currentStep);
    if (currentIndex > 0) {
      updateStep(stepOrder[currentIndex - 1]);
    }
  };

  const resetApp = () => {
    setState({
      currentStep: AppStep.BRAND_DNA,
      brandDNA: undefined,
      marketAnalysis: undefined,
      campaignPlan: undefined,
      blueprints: undefined,
      productionAssets: undefined,
      qualityAudit: undefined,
      performancePrediction: undefined,
      variations: undefined,
      bestVariationId: undefined
    });
    setMaxStepReached(AppStep.BRAND_DNA);
  };

  const onConfirmDNA = (dna: BrandDNA) => {
    setState(prev => ({ ...prev, brandDNA: dna }));
    updateStep(AppStep.MARKET_ANALYSIS);
  };

  const onConfirmAnalysis = (analysis: MarketAnalysis) => {
    setState(prev => ({ ...prev, marketAnalysis: analysis }));
    updateStep(AppStep.CAMPAIGN_STRATEGY);
  };

  const onConfirmStrategy = (plan: CampaignPlan) => {
    setState(prev => ({ 
      ...prev, 
      campaignPlan: plan,
      blueprints: undefined,
      productionAssets: undefined,
      qualityAudit: undefined,
      performancePrediction: undefined,
      variations: undefined,
      bestVariationId: undefined
    }));
    updateStep(AppStep.CREATIVE_BLUEPRINTS);
  };

  const onConfirmBlueprints = (blueprints: AssetBlueprint[]) => {
    setState(prev => ({ ...prev, blueprints }));
    updateStep(AppStep.ASSET_PRODUCTION);
  };

  const onConfirmProduction = (assets: ProductionAsset[]) => {
    setState(prev => ({ ...prev, productionAssets: assets }));
    updateStep(AppStep.QUALITY_PREDICTION);
  };

  const onConfirmAudit = (audit: QualityAudit, performance: PerformanceMetrics) => {
    setState(prev => ({ ...prev, qualityAudit: audit, performancePrediction: performance }));
    updateStep(AppStep.STRATEGY_VARIATIONS);
  };

  const onConfirmVariations = (variations: StrategyVariation[], bestId: number) => {
    setState(prev => ({ ...prev, variations, bestVariationId: bestId }));
    updateStep(AppStep.FINAL_RECOMMENDATION);
  };

  const renderStep = () => {
    switch (state.currentStep) {
      case AppStep.BRAND_DNA:
        return <BrandIntake onConfirm={onConfirmDNA} initialData={state.brandDNA} />;
      case AppStep.MARKET_ANALYSIS:
        return <MarketAnalysisComponent dna={state.brandDNA!} onConfirm={onConfirmAnalysis} initialData={state.marketAnalysis} onBack={handleBack} />;
      case AppStep.CAMPAIGN_STRATEGY:
        return <CampaignPlanner dna={state.brandDNA!} marketAnalysis={state.marketAnalysis} onConfirm={onConfirmStrategy} initialData={state.campaignPlan} onBack={handleBack} />;
      case AppStep.CREATIVE_BLUEPRINTS:
        return <CreativeBlueprints dna={state.brandDNA!} plan={state.campaignPlan!} onConfirm={onConfirmBlueprints} initialData={state.blueprints} onBack={handleBack} />;
      case AppStep.ASSET_PRODUCTION:
        return <AssetProduction dna={state.brandDNA!} blueprints={state.blueprints!} initialAssets={state.productionAssets} onConfirm={onConfirmProduction} onBack={handleBack} />;
      case AppStep.QUALITY_PREDICTION:
        return <QualityPrediction dna={state.brandDNA!} blueprints={state.blueprints!} onConfirm={onConfirmAudit} onBack={handleBack} />;
      case AppStep.STRATEGY_VARIATIONS:
        return <StrategyVariations dna={state.brandDNA!} plan={state.campaignPlan!} onConfirm={onConfirmVariations} onBack={handleBack} />;
      case AppStep.FINAL_RECOMMENDATION:
        return <FinalSummary state={state} onReset={resetApp} onBack={handleBack} />;
      default:
        return null;
    }
  };

  return (
    <ApiKeyGuard>
      <div className="min-h-screen font-sans text-slate-900 bg-slate-50 relative selection:bg-indigo-200 selection:text-indigo-900 overflow-x-hidden">
        
        {/* Vibrant Mesh Background */}
        <div className="fixed inset-0 z-0">
          <div className="absolute inset-0 bg-[#F0F4FF]"></div>
          
          {/* Colorful Orbs */}
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-500/20 rounded-full blur-[100px] animate-pulse" style={{animationDuration: '8s'}} />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/20 rounded-full blur-[100px] animate-pulse" style={{animationDuration: '10s'}} />
          <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-cyan-400/20 rounded-full blur-[80px]" />
          <div className="absolute bottom-[20%] left-[10%] w-[30%] h-[30%] bg-pink-400/10 rounded-full blur-[80px]" />

          {/* Grid Overlay */}
          <div 
            className="absolute inset-0 opacity-[0.3]" 
            style={{ 
              backgroundImage: `linear-gradient(to right, #6366f1 1px, transparent 1px), linear-gradient(to bottom, #6366f1 1px, transparent 1px)`,
              backgroundSize: '60px 60px',
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 100%)' 
            }} 
          />
        </div>

        {/* Main Content Wrapper */}
        <div className="relative z-10 flex flex-col min-h-screen">
          {/* Ops Header */}
          <nav className="bg-white/70 backdrop-blur-xl border-b border-white/50 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between h-16">
                <div className="flex items-center gap-3 cursor-pointer group" onClick={resetApp}>
                  <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg shadow-indigo-500/30">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-900 font-black tracking-tight text-lg leading-none">BrandOps<span className="text-indigo-600">.AI</span></span>
                    <span className="text-[9px] text-slate-500 font-bold font-mono uppercase tracking-widest leading-none mt-1">Autonomous Marketing Engine</span>
                  </div>
                </div>
                
                <div className="hidden md:flex items-center space-x-4">
                   <div className="px-3 py-1 bg-white/50 rounded-full border border-white/50 shadow-sm backdrop-blur-sm">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-2">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
                        System Online
                      </span>
                   </div>
                </div>
              </div>
            </div>
          </nav>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-grow">
            <StepIndicator 
              currentStep={state.currentStep} 
              maxStepReached={maxStepReached} 
              onStepClick={(step) => setState(prev => ({ ...prev, currentStep: step }))}
            />
            <main className="relative">{renderStep()}</main>
          </div>

          <footer className="w-full text-center py-8 text-[10px] text-slate-400 font-mono uppercase tracking-widest mt-auto">
            BrandOps AI System v2.1 • <span className="text-indigo-600 font-bold">Secure Environment</span>
          </footer>
        </div>
      </div>
    </ApiKeyGuard>
  );
};

export default App;
