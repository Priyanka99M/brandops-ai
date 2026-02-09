
import React, { useState } from 'react';
import { CampaignPlan } from '../types';
import { generateImage, editImage } from '../services/geminiService';

interface CreativeGenerationProps {
  plan: CampaignPlan;
  onConfirm: (imageUrl: string) => void;
  initialImage?: string;
}

export const CreativeGeneration: React.FC<CreativeGenerationProps> = ({ plan, onConfirm, initialImage }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(initialImage || null);
  const [isLoading, setIsLoading] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Generate the main visual using the plan's visual_concept
  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const url = await generateImage(plan.visual_concept);
      setImageUrl(url);
    } catch (error) {
      console.error(error);
      alert('Failed to generate image. Ensure your API key is selected.');
    } finally {
      setIsLoading(false);
    }
  };

  // Refine the generated visual using a text prompt via gemini-2.5-flash-image
  const handleEdit = async () => {
    if (!imageUrl || !editPrompt.trim()) return;
    setIsEditing(true);
    try {
      const newUrl = await editImage(imageUrl, editPrompt);
      setImageUrl(newUrl);
      setEditPrompt('');
    } catch (error) {
      console.error(error);
      alert('Failed to edit image.');
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">Creative Production</h2>
          <p className="text-gray-500 text-sm">
            We'll use Gemini to generate your main visual based on the "Visual Concept" from the planner.
          </p>
          
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
            <h4 className="text-xs font-bold text-blue-600 uppercase mb-2">Visual Concept</h4>
            <p className="text-sm text-blue-800 leading-relaxed italic">"{plan.visual_concept}"</p>
          </div>

          {!imageUrl ? (
            <button 
              disabled={isLoading}
              onClick={handleGenerate}
              className={`w-full py-4 rounded-xl font-bold text-white transition-all ${
                isLoading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-100'
              }`}
            >
              {isLoading ? 'Generating Masterpiece...' : 'Generate AI Visual'}
            </button>
          ) : (
            <div className="space-y-6 pt-4 border-t border-gray-100">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-700">Refine with AI (Gemini 2.5 Flash)</label>
                <div className="flex gap-2">
                  <input 
                    className="flex-1 p-3 border border-gray-200 rounded-xl bg-gray-50 text-sm text-gray-900"
                    placeholder="e.g. 'Add more sunlight' or 'Change background to sunset'..."
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                  />
                  <button 
                    disabled={isEditing || !editPrompt.trim()}
                    onClick={handleEdit}
                    className="px-4 py-2 bg-purple-600 text-white font-semibold rounded-xl hover:bg-purple-700 disabled:bg-purple-300"
                  >
                    {isEditing ? 'Editing...' : 'Refine'}
                  </button>
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={handleGenerate}
                  className="flex-1 py-3 px-6 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200"
                >
                  Regenerate All
                </button>
                <button 
                  onClick={() => onConfirm(imageUrl)}
                  className="flex-1 py-3 px-6 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 shadow-lg shadow-green-100"
                >
                  Proceed to Quality Check
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="w-full md:w-[400px] flex flex-col items-center justify-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 relative min-h-[400px]">
          {isLoading || isEditing ? (
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-sm text-gray-400 font-medium">Cooking up pixels...</p>
            </div>
          ) : imageUrl ? (
            <img src={imageUrl} alt="Generated Creative" className="w-full h-full object-cover rounded-2xl shadow-2xl" />
          ) : (
            <div className="text-center p-8">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-sm text-gray-400">Visual will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
