export type ReportType =
  | 'EXECUTIVE_REVENUE'
  | 'SALES_PIPELINE'
  | 'REP_PERFORMANCE'
  | 'CUSTOMER_ACCOUNTS';

export type ReportExportFormat = 'CSV' | 'JSON';

export interface RevenueMetrics {
  mrr: number;
  arr: number;
  total_revenue: number;
  collected_cash: number;
  outstanding_receivables: number;
  expansion_revenue: number;
  churn_rate_pct: number;
  net_retention_rate_pct: number;
}

export interface PipelineVelocity {
  velocity_score: number;
  open_deals_count: number;
  win_rate_pct: number;
  avg_deal_size: number;
  avg_cycle_length_days: number;
  total_pipeline_value: number;
  weighted_pipeline_value: number;
}

export interface FunnelStage {
  stage_id: string;
  stage_name: string;
  order_index: number;
  deals_count: number;
  total_value: number;
  conversion_from_prev_pct: number;
  drop_off_pct: number;
}

export interface RepPerformance {
  user_id: string;
  rep_name: string;
  activities_count: number;
  deals_won_count: number;
  deals_open_count: number;
  revenue_generated: number;
  quota_target: number;
  quota_attainment_pct: number;
}

export interface MonthlyTrend {
  month_label: string;
  revenue: number;
  deals_won: number;
  new_customers: number;
}

export interface ExecutiveDashboardResponse {
  revenue: RevenueMetrics;
  velocity: PipelineVelocity;
  funnel: FunnelStage[];
  top_reps: RepPerformance[];
  monthly_trends: MonthlyTrend[];
  top_lead_sources: Array<{ source: string; count: number }>;
}
