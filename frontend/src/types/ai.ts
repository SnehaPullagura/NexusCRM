export interface LeadScorePrediction {
  lead_id: string;
  lead_name: string;
  company_name: string;
  score: number;
  grade: 'A' | 'B' | 'C' | 'D';
  conversion_probability: number;
  positive_factors: string[];
  negative_factors: string[];
  recommended_action: string;
}

export interface DealWinProbabilityPrediction {
  deal_id: string;
  deal_title: string;
  customer_name: string;
  amount: number;
  win_probability: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  predicted_close_days: number;
  top_drivers: string[];
  churn_risk_warning?: string;
}

export interface MLModelMetadata {
  model_name: string;
  version: string;
  algorithm: string;
  accuracy_auc_roc: number;
  precision: number;
  recall: number;
  brier_score: number;
  total_training_samples: number;
  last_trained_at: string;
  feature_importances: Record<string, number>;
}

export interface AIIntelligenceHubResponse {
  lead_scoring_model: MLModelMetadata;
  deal_win_model: MLModelMetadata;
  scored_leads_count: number;
  high_probability_deals_value: number;
  at_risk_deals_count: number;
  recent_lead_predictions: LeadScorePrediction[];
  recent_deal_predictions: DealWinProbabilityPrediction[];
}
