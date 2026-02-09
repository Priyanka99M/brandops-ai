
export enum AppStep {
  BRAND_DNA = 'BRAND_DNA',
  MARKET_ANALYSIS = 'MARKET_ANALYSIS',
  CAMPAIGN_STRATEGY = 'CAMPAIGN_STRATEGY',
  CREATIVE_BLUEPRINTS = 'CREATIVE_BLUEPRINTS',
  ASSET_PRODUCTION = 'ASSET_PRODUCTION',
  QUALITY_PREDICTION = 'QUALITY_PREDICTION',
  STRATEGY_VARIATIONS = 'STRATEGY_VARIATIONS',
  FINAL_RECOMMENDATION = 'FINAL_RECOMMENDATION'
}

export interface BrandDNA {
  name: string;
  brand_voice: string;
  target_audience: string;
  tone: string;
  values: string[];
  visual_constraints: string[];
  business_goal: string;
  logo?: string; // Base64
  productImage?: string; // Base64
  moodBoard?: string; // Base64
}

export interface Competitor {
  name: string;
  strengths: string;
  weaknesses: string;
}

export interface TimelinePhase {
  phase_name: string;
  duration: string;
  focus: string;
}

export interface MarketAnalysis {
  trends: string[];
  competitors: Competitor[];
  market_positioning: string;
  positioning_explanation: string;
  suggested_timeline: TimelinePhase[];
  strategic_opportunities: string[];
}

export interface CampaignAsset {
  asset_type: 'post' | 'reel' | 'email' | 'landing page';
  messaging_angle: string;
  goal: string;
}

export interface CampaignPlan {
  campaign_theme: string;
  visual_concept: string;
  assets: CampaignAsset[];
}

export interface AssetBlueprint {
  asset_type: string;
  layout_structure: string[];
  headline_copy: string;
  subtext_copy: string;
  cta_copy: string;
  tone_guidelines: string;
  accessibility_considerations: string;
}

export interface ProductionAsset {
  blueprintIndex: number;
  imageUrl?: string;
  videoUrl?: string;
  emailBody?: string;
}

export interface PerformanceMetrics {
  engagement_likelihood: number; // 0-1
  click_through_potential: string;
  brand_recall_strength: string;
  reasoning: string;
  risks: string[];
}

export interface QualityAudit {
  status: 'PASS' | 'FAIL';
  explanation: string;
  proposed_fixes: string[];
}

export interface ImageQualityReport {
  clarity: number;
  legibility: number;
  brandConsistency: number;
  isPassed: boolean;
  feedback: string;
}

export interface StrategyVariation {
  variation_id: number;
  variation_summary: string;
  predicted_performance: string;
}

export interface AppState {
  currentStep: AppStep;
  brandDNA?: BrandDNA;
  marketAnalysis?: MarketAnalysis;
  campaignPlan?: CampaignPlan;
  blueprints?: AssetBlueprint[];
  productionAssets?: ProductionAsset[]; 
  qualityAudit?: QualityAudit;
  performancePrediction?: PerformanceMetrics;
  variations?: StrategyVariation[];
  bestVariationId?: number;
}
