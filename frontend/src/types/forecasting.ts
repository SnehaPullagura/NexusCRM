export interface MonteCarloDistributionBin {
  bin_label: string;
  min_amount: number;
  max_amount: number;
  frequency: number;
  probability_pct: number;
}

export interface MonteCarloForecast {
  iterations: number;
  conservative_p10: number;
  expected_p50: number;
  optimistic_p90: number;
  weighted_pipeline: number;
  total_open_pipeline: number;
  closed_won_revenue: number;
  distribution: MonteCarloDistributionBin[];
}

export interface ScenarioSimulationRequest {
  win_rate_modifier_pct: number;
  deal_size_modifier_pct: number;
  cycle_days_modifier_pct: number;
}

export interface ScenarioSimulationResult {
  baseline_forecast: number;
  simulated_forecast: number;
  forecast_delta: number;
  forecast_delta_pct: number;
  projected_won_deals_count: number;
  velocity_score: number;
  insights: string[];
}

export interface PipelineAnomaly {
  id: string;
  anomaly_type: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  entity_title: string;
  entity_type: string;
  description: string;
  detected_at: string;
  recommended_remediation: string;
}

export interface ExecutiveAIInsight {
  category: string;
  headline: string;
  details: string;
  impact_level: string;
}

export interface ForecastingStudioResponse {
  monte_carlo: MonteCarloForecast;
  anomalies: PipelineAnomaly[];
  executive_insights: ExecutiveAIInsight[];
  forecast_categories: Record<string, number>;
}
