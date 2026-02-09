
import React from 'react';
import { AppStep } from '../types';

interface StepIndicatorProps {
  currentStep: AppStep;
  maxStepReached: AppStep;
  onStepClick: (step: AppStep) => void;
}

const steps = [
  { id: AppStep.BRAND_DNA, label: 'DNA' },
  { id: AppStep.MARKET_ANALYSIS, label: 'Analysis' },
  { id: AppStep.CAMPAIGN_STRATEGY, label: 'Strategy' },
  { id: AppStep.CREATIVE_BLUEPRINTS, label: 'Blueprints' },
  { id: AppStep.ASSET_PRODUCTION, label: 'Production' },
  { id: AppStep.QUALITY_PREDICTION, label: 'QA Audit' },
  { id: AppStep.STRATEGY_VARIATIONS, label: 'Variations' },
  { id: AppStep.FINAL_RECOMMENDATION, label: 'Ops Report' },
];

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, maxStepReached, onStepClick }) => {
  const currentIndex = steps.findIndex(s => s.id === currentStep);
  const maxIndex = steps.findIndex(s => s.id === maxStepReached);

  return (
    <div className="w-full max-w-7xl mx-auto mb-10 px-4">
      <div className="flex items-center justify-between relative">
        {/* Connecting Line */}
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-0.5 bg-slate-200 -z-10" />
        <div 
          className="absolute left-0 top-1/2 transform -translate-y-1/2 h-0.5 bg-indigo-600 -z-10 transition-all duration-500" 
          style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, idx) => {
          const isActive = idx <= currentIndex;
          const isCurrent = step.id === currentStep;
          const isReached = idx <= maxIndex;
          
          return (
            <div 
              key={step.id} 
              className={`flex flex-col items-center group ${isReached ? 'cursor-pointer' : 'cursor-default'}`}
              onClick={() => isReached && onStepClick(step.id)}
            >
              <div className={`w-4 h-4 rounded-full border-2 ring-4 ring-white transition-all duration-300 ${
                isCurrent ? 'bg-indigo-600 border-indigo-600 scale-125' :
                isActive ? 'bg-indigo-600 border-indigo-600' :
                isReached ? 'bg-white border-indigo-300' :
                'bg-white border-slate-300'
              }`} />
              
              <span className={`absolute mt-6 text-[10px] font-bold uppercase tracking-wider transition-all duration-300 ${
                isCurrent ? 'text-indigo-700 translate-y-0 opacity-100' : 
                isActive ? 'text-slate-600 translate-y-1 opacity-0 hover:opacity-100' :
                'text-slate-400 translate-y-1 opacity-0'
              }`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="text-center mt-6">
         <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">
            Phase {currentIndex + 1}: <span className="text-indigo-600">{steps[currentIndex].label}</span>
         </h2>
      </div>
    </div>
  );
};
