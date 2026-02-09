
import React, { useState, useEffect } from 'react';
import { BrandDNA, CampaignPlan, ImageQualityReport } from '../types';
import { checkImageQuality } from '../services/geminiService';

interface QualityCheckProps {
  dna: BrandDNA;
  plan: CampaignPlan;
  imageUrl: string;
  onConfirm: (report: ImageQualityReport) => void;
}

export const QualityCheck: React.FC<QualityCheckProps> = ({ dna, plan, imageUrl, onConfirm }) => {
  const [report, setReport] = useState<ImageQualityReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const runCheck = async () => {
      try {
        const r = await checkImageQuality(imageUrl, dna, plan);
        setReport(r);
      } catch (error) {
        console.error(error);
        alert('Quality check failed.');
      } finally {
        setIsLoading(false);
      }
    };
    runCheck();
  }, [imageUrl, dna, plan]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 bg-white rounded-2xl border border-gray-100 max-w-2xl mx-auto">
        <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-lg font-medium text-gray-600">Analyzing brand consistency...</p>
      </div>
    );
  }

  if (!report) return null;

  const Metric = ({ label, value }: { label: string, value: number }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-bold text-gray-600">{label}</span>
        <span className={`text-sm font-bold ${value >= 8 ? 'text-green-600' : value >= 5 ? 'text-orange-500' : 'text-red-500'}`}>
          {value}/10
        </span>
      </div>
      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-1000 ${value >= 8 ? 'bg-green-500' : value >= 5 ? 'bg-orange-400' : 'bg-red-500'}`}
          style={{ width: `${value * 10}%` }}
        />
      </div>
    </div>
  );

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">AI Quality Audit</h2>

      <div className="grid grid-cols-1 gap-6 mb-8">
        <Metric label="Visual Clarity" value={report.clarity} />
        <Metric label="Text Legibility" value={report.legibility} />
        <Metric label="Brand Consistency" value={report.brandConsistency} />
      </div>

      <div className={`p-6 rounded-xl border mb-8 ${report.isPassed ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-3 h-3 rounded-full ${report.isPassed ? 'bg-green-500' : 'bg-red-500'}`} />
          <h4 className={`text-sm font-bold uppercase ${report.isPassed ? 'text-green-700' : 'text-red-700'}`}>
            Audit {report.isPassed ? 'Passed' : 'Attention Required'}
          </h4>
        </div>
        <p className="text-sm text-gray-700 leading-relaxed">{report.feedback}</p>
      </div>

      <div className="flex gap-4">
        <button 
          onClick={() => window.history.back()}
          className="px-6 py-4 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200"
        >
          Go Back & Edit
        </button>
        <button 
          onClick={() => onConfirm(report)}
          className="flex-1 py-4 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 shadow-lg shadow-green-100"
        >
          Finalize Campaign
        </button>
      </div>
    </div>
  );
};
