export type CustomerSegmentType =
  | 'CHAMPIONS'
  | 'LOYAL_GROWTH'
  | 'POTENTIAL_HIGH_VALUE'
  | 'AT_RISK_CHURN'
  | 'DORMANT';

export interface CustomerSegmentItem {
  customer_id: string;
  customer_name: string;
  industry?: string;
  annual_revenue: number;
  recency_days: number;
  frequency_score: number;
  monetary_score: number;
  segment: CustomerSegmentType;
  health_score: number;
}

export interface SegmentSummary {
  segment: CustomerSegmentType;
  label: string;
  description: string;
  customer_count: number;
  total_revenue: number;
  avg_health_score: number;
  recommended_strategy: string;
}

export interface NextBestAction {
  id: string;
  customer_id: string;
  customer_name: string;
  action_type: string;
  title: string;
  reasoning: string;
  confidence_score: number;
  priority: 'URGENT' | 'HIGH' | 'MEDIUM';
  impact_revenue: number;
  is_completed: boolean;
}

export interface NLPSentimentAnalysis {
  text: string;
  sentiment: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | 'URGENT';
  confidence: number;
  extracted_entities: Array<{ type: string; text: string }>;
  key_insights: string[];
}

export interface SegmentationHubResponse {
  segments: SegmentSummary[];
  top_next_best_actions: NextBestAction[];
  customers: CustomerSegmentItem[];
}
