
import { GoogleGenAI, Type } from "@google/genai";
import { 
  BrandDNA, 
  CampaignPlan, 
  AssetBlueprint, 
  PerformanceMetrics, 
  QualityAudit, 
  StrategyVariation,
  ImageQualityReport,
  MarketAnalysis
} from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const isRateLimitError = (error: any) => {
  return (
    error?.status === 429 || 
    error?.code === 429 ||
    error?.message?.includes("429") ||
    error?.message?.includes("quota") ||
    error?.error?.code === 429 ||
    error?.error?.status === "RESOURCE_EXHAUSTED"
  );
};

const withRetry = async <T>(operation: () => Promise<T>, maxRetries = 3, initialDelay = 2000): Promise<T> => {
  let lastError: any;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error: any) {
      lastError = error;
      if (isRateLimitError(error) && attempt < maxRetries) {
        const delay = initialDelay * Math.pow(2, attempt);
        console.warn(`Rate limit hit. Retrying in ${delay}ms (Attempt ${attempt + 1}/${maxRetries})...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      break;
    }
  }
  return handleApiError(lastError);
};

const handleApiError = async (error: any) => {
  if (error?.message?.includes("Requested entity was not found.")) {
    if (typeof window !== 'undefined' && (window as any).aistudio) {
      await (window as any).aistudio.openSelectKey();
    }
  }
  if (isRateLimitError(error)) {
    console.error("Rate limit exceeded persistently:", JSON.stringify(error, null, 2));
    alert("The AI service is currently receiving too many requests (Rate Limit). Please wait a moment and try again.");
  } else {
    console.error("API Error:", error);
  }
  throw error;
};

export const extractBrandDNA = async (userInput: string): Promise<BrandDNA> => {
  return withRetry(async () => {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Upgraded to Pro
      contents: `Extract structured Brand DNA from: "${userInput}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            brand_voice: { type: Type.STRING },
            target_audience: { type: Type.STRING },
            tone: { type: Type.STRING },
            values: { type: Type.ARRAY, items: { type: Type.STRING } },
            visual_constraints: { type: Type.ARRAY, items: { type: Type.STRING } },
            business_goal: { type: Type.STRING },
          },
          required: ["name", "brand_voice", "target_audience", "tone", "values", "visual_constraints", "business_goal"],
        },
      },
    });
    return JSON.parse(response.text || '{}');
  });
};

export const performMarketAnalysis = async (dna: BrandDNA): Promise<MarketAnalysis> => {
  return withRetry(async () => {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Perform a comprehensive market analysis for a brand with this DNA: ${JSON.stringify(dna)}. 
      Identify top current trends, analyze potential competitors (real or archetypal), determine market positioning with a clear explanation, and suggest a strategic campaign timeline.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            trends: { type: Type.ARRAY, items: { type: Type.STRING } },
            competitors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  strengths: { type: Type.STRING },
                  weaknesses: { type: Type.STRING }
                },
                required: ["name", "strengths", "weaknesses"]
              }
            },
            market_positioning: { type: Type.STRING },
            positioning_explanation: { type: Type.STRING },
            strategic_opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggested_timeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase_name: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  focus: { type: Type.STRING }
                },
                required: ["phase_name", "duration", "focus"]
              }
            }
          },
          required: ["trends", "competitors", "market_positioning", "positioning_explanation", "strategic_opportunities", "suggested_timeline"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  });
};

export const planStrategy = async (dna: BrandDNA, analysis?: MarketAnalysis): Promise<CampaignPlan> => {
  return withRetry(async () => {
    const ai = getAI();
    const prompt = `Propose a marketing campaign strategy for: ${JSON.stringify(dna)}. 
    ${analysis ? `Base this strategy heavily on the following Market Analysis: ${JSON.stringify(analysis)}. Align assets with the identified trends and positioning.` : ''}`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Pro
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            campaign_theme: { type: Type.STRING },
            visual_concept: { type: Type.STRING },
            assets: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  asset_type: { type: Type.STRING, enum: ["post", "reel", "email", "landing page"] },
                  messaging_angle: { type: Type.STRING },
                  goal: { type: Type.STRING }
                },
                required: ["asset_type", "messaging_angle", "goal"]
              }
            }
          },
          required: ["campaign_theme", "visual_concept", "assets"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  });
};

export const refineStrategy = async (dna: BrandDNA, currentPlan: CampaignPlan, feedback: string): Promise<CampaignPlan> => {
  return withRetry(async () => {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Upgraded to Pro
      contents: `Refine this campaign strategy based on the feedback. User Feedback: "${feedback}". DNA: ${JSON.stringify(dna)}. Plan: ${JSON.stringify(currentPlan)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            campaign_theme: { type: Type.STRING },
            visual_concept: { type: Type.STRING },
            assets: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  asset_type: { type: Type.STRING, enum: ["post", "reel", "email", "landing page"] },
                  messaging_angle: { type: Type.STRING },
                  goal: { type: Type.STRING }
                },
                required: ["asset_type", "messaging_angle", "goal"]
              }
            }
          },
          required: ["campaign_theme", "visual_concept", "assets"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  });
};

export const generateBlueprints = async (dna: BrandDNA, plan: CampaignPlan): Promise<AssetBlueprint[]> => {
  return withRetry(async () => {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Pro
      contents: `Generate creative blueprints for each asset. Brand: ${dna.name}. Goal: ${dna.business_goal}. Plan: ${JSON.stringify(plan)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              asset_type: { type: Type.STRING },
              layout_structure: { type: Type.ARRAY, items: { type: Type.STRING } },
              headline_copy: { type: Type.STRING },
              subtext_copy: { type: Type.STRING },
              cta_copy: { type: Type.STRING },
              tone_guidelines: { type: Type.STRING },
              accessibility_considerations: { type: Type.STRING },
            },
            required: ["asset_type", "layout_structure", "headline_copy", "subtext_copy", "cta_copy", "tone_guidelines", "accessibility_considerations"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  });
};

export const generateHighResImage = async (dna: BrandDNA, blueprint: AssetBlueprint, refinement?: string): Promise<string> => {
  return withRetry(async () => {
    const ai = getAI();
    let aspectRatio: "1:1" | "9:16" | "16:9" = "1:1";
    if (blueprint.asset_type === 'reel') aspectRatio = "9:16";
    if (blueprint.asset_type === 'email' || blueprint.asset_type === 'landing page') aspectRatio = "16:9";

    const promptText = `High-fidelity ${blueprint.asset_type} marketing visual. Headline: ${blueprint.headline_copy}. Brand: ${dna.name}. Tone: ${dna.tone}. ${refinement ? `Refinement Instruction: ${refinement}` : ''}`;

    const promptParts: any[] = [
      { text: promptText }
    ];

    const addImagePart = (base64Str: string) => {
        const matches = base64Str.match(/^data:(.+);base64,(.+)$/);
        if (matches) {
            promptParts.push({ inlineData: { mimeType: matches[1], data: matches[2] } });
        }
    };

    if (dna.logo) addImagePart(dna.logo);
    if (dna.productImage) addImagePart(dna.productImage);
    if (dna.moodBoard) addImagePart(dna.moodBoard);

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview', // Specialized Image Model
      contents: { parts: promptParts },
      config: {
        imageConfig: { aspectRatio, imageSize: "1K" }
      }
    });
    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (part?.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    throw new Error("No image data");
  });
};

export const generateImage = async (prompt: string): Promise<string> => {
  return withRetry(async () => {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview', // Upgraded generic image generation to Gemini 3 Pro Image
      contents: prompt,
    });
    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (part?.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    throw new Error("No image data");
  });
};

export const checkImageQuality = async (imageUrl: string, dna: BrandDNA, plan: CampaignPlan): Promise<ImageQualityReport> => {
  return withRetry(async () => {
    const ai = getAI();
    const [header, data] = imageUrl.split(',');
    const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Upgraded to Pro for deeper visual analysis
      contents: {
        parts: [
          { inlineData: { data, mimeType } },
          { text: `Evaluate this marketing visual against the Brand DNA and Campaign Plan. 
                   DNA: ${JSON.stringify(dna)}
                   Plan: ${JSON.stringify(plan)}` }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            clarity: { type: Type.NUMBER },
            legibility: { type: Type.NUMBER },
            brandConsistency: { type: Type.NUMBER },
            isPassed: { type: Type.BOOLEAN },
            feedback: { type: Type.STRING }
          },
          required: ["clarity", "legibility", "brandConsistency", "isPassed", "feedback"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  });
};

export const generateVeoVideo = async (dna: BrandDNA, blueprint: AssetBlueprint, refinement?: string): Promise<string> => {
    // Note: We use a custom retry strategy inside for better control over long-running jobs.
    const ai = getAI();
    const prompt = `A cinematic, realistic ${blueprint.asset_type} video advertisement for ${dna.name}. Headline: "${blueprint.headline_copy}". High resolution, professional lighting, marketing style. Visual Concept: ${blueprint.tone_guidelines}. ${refinement ? `Important modification instructions: ${refinement}` : ''}`;
    
    // Select the best image for video generation (Product > MoodBoard > Logo)
    const referenceImage = dna.productImage || dna.moodBoard || dna.logo;
    
    let imageParam = undefined;
    if (referenceImage) {
        const matches = referenceImage.match(/^data:(.+);base64,(.+)$/);
        // Ensure strictly supported MIME types for Veo
        const supportedTypes = ['image/png', 'image/jpeg', 'image/webp'];
        if (matches && supportedTypes.includes(matches[1])) {
            imageParam = {
                mimeType: matches[1],
                imageBytes: matches[2]
            };
        }
    }

    const pollOperation = async (op: any) => {
        let currentOp = op;
        while (!currentOp.done) {
            await new Promise(resolve => setTimeout(resolve, 10000)); // Recommended 10s delay
            
            // Retry logic for the polling call specifically to avoid restarting the whole job on transient errors
            let pollAttempts = 0;
            while (pollAttempts < 5) {
                try {
                    currentOp = await ai.operations.getVideosOperation({ operation: currentOp });
                    break; // Success
                } catch (e: any) {
                    pollAttempts++;
                    console.warn(`Polling attempt ${pollAttempts} failed`, e);
                    if (isRateLimitError(e) || e?.status >= 500) {
                         const delay = 5000 * Math.pow(2, pollAttempts);
                         await new Promise(resolve => setTimeout(resolve, delay));
                    } else {
                        throw e; // Fatal error
                    }
                }
            }
        }
        if (currentOp.error) {
           throw new Error(`Video generation failed: ${currentOp.error.message || 'Unknown error'}`);
        }
        return currentOp;
    };

    const fetchVideoBlob = async (uri: string) => {
        const response = await fetch(`${uri}&key=${process.env.API_KEY}`);
        if (!response.ok) throw new Error(`Video download failed: ${response.statusText}`);
        const blob = await response.blob();
        return URL.createObjectURL(blob);
    };

    // Helper to start generation with retries for 429s (Job Creation)
    const startGeneration = async (options: any) => {
        return withRetry(async () => {
             return await ai.models.generateVideos(options);
        }, 3, 5000); 
    };

    // Attempt 1: Try with Image if available
    if (imageParam) {
        try {
            console.log("Attempting Veo generation with Image Reference...");
            let operation = await startGeneration({
                model: 'veo-3.1-fast-generate-preview', 
                prompt: prompt,
                image: imageParam,
                config: {
                    numberOfVideos: 1,
                    // Preview model often requires 720p when using image input
                    resolution: '720p',
                    aspectRatio: '9:16'
                }
            });

            operation = await pollOperation(operation);
            const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
            if (!downloadLink) throw new Error("No video URI returned with image input");
            return await fetchVideoBlob(downloadLink);

        } catch (error) {
            console.warn("Video generation with image failed, attempting text-only fallback...", error);
            // Fall through to text-only attempt
        }
    }

    // Attempt 2: Text-only (Fallback or Primary)
    console.log("Attempting Veo generation (Text Only)...");
    let operation = await startGeneration({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
            numberOfVideos: 1,
            // 1080p is supported for text-to-video
            resolution: '1080p',
            aspectRatio: '9:16'
        }
    });

    operation = await pollOperation(operation);
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("No video URI returned in fallback");
    return await fetchVideoBlob(downloadLink);
};

export const generateEmailBody = async (dna: BrandDNA, blueprint: AssetBlueprint, refinement?: string): Promise<string> => {
  return withRetry(async () => {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Upgraded to Pro for better copywriting
      contents: `Write a compelling marketing email body for: ${JSON.stringify(blueprint)}. Brand DNA: ${JSON.stringify(dna)}. Use the headline "${blueprint.headline_copy}" and CTA "${blueprint.cta_copy}". ${refinement ? `Refinement Feedback from user: ${refinement}` : ''}. 
      CRITICAL INSTRUCTION: Return ONLY plain text. Do not use HTML tags, Markdown, or any special formatting. Just the natural language email copy.`,
    });
    return response.text || '';
  });
};

export const editImage = async (imageUrl: string, prompt: string): Promise<string> => {
  return withRetry(async () => {
    const ai = getAI();
    const [header, data] = imageUrl.split(',');
    const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview', // Upgraded image editing to Pro
      contents: {
        parts: [
          { inlineData: { data, mimeType } },
          { text: prompt }
        ]
      }
    });
    const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
    if (part?.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    throw new Error("Edit failed");
  });
};

export const auditAndPredict = async (dna: BrandDNA, blueprints: AssetBlueprint[], images?: string[]): Promise<{ audit: QualityAudit, performance: PerformanceMetrics }> => {
  return withRetry(async () => {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Pro
      contents: `Evaluate this campaign. DNA: ${JSON.stringify(dna)}. Blueprints: ${JSON.stringify(blueprints)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            audit: {
              type: Type.OBJECT,
              properties: {
                status: { type: Type.STRING },
                explanation: { type: Type.STRING },
                proposed_fixes: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["status", "explanation", "proposed_fixes"]
            },
            performance: {
              type: Type.OBJECT,
              properties: {
                engagement_likelihood: { type: Type.NUMBER },
                click_through_potential: { type: Type.STRING },
                brand_recall_strength: { type: Type.STRING },
                reasoning: { type: Type.STRING },
                risks: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["engagement_likelihood", "click_through_potential", "brand_recall_strength", "reasoning", "risks"]
            }
          },
          required: ["audit", "performance"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  });
};

export const generateVariations = async (dna: BrandDNA, originalPlan: CampaignPlan): Promise<StrategyVariation[]> => {
  return withRetry(async () => {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Pro
      contents: `Variations for ${JSON.stringify(dna)}. Plan: ${JSON.stringify(originalPlan)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              variation_id: { type: Type.NUMBER },
              variation_summary: { type: Type.STRING },
              predicted_performance: { type: Type.STRING }
            },
            required: ["variation_id", "variation_summary", "predicted_performance"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  });
};
