export type JourneyEventType =
  | 'ACTIVITY'
  | 'OPPORTUNITY_STAGE'
  | 'QUOTE_LIFECYCLE'
  | 'INVOICE_BILLING'
  | 'TASK_COMPLETED'
  | 'LEAD_CONVERTED'
  | 'COMMUNICATION';

export type HealthStatus = 'EXCELLENT' | 'HEALTHY' | 'AT_RISK' | 'CRITICAL';

export interface JourneyEvent {
  id: string;
  event_type: JourneyEventType;
  title: string;
  description?: string;
  timestamp: string;
  icon: string;
  badge_color: string;
  performed_by?: string;
  metadata?: Record<string, any>;
}

export interface CustomerHealthBreakdown {
  overall_score: number;
  health_status: HealthStatus;
  engagement_score: number;
  pipeline_score: number;
  payment_score: number;
  task_sla_score: number;
  positive_signals: string[];
  risk_factors: string[];
}

export interface CustomerJourneyResponse {
  customer_id: string;
  customer_name: string;
  health: CustomerHealthBreakdown;
  events: JourneyEvent[];
  total_events: number;
  milestones_count: number;
}

export interface JourneyOverviewStats {
  total_tracked_customers: number;
  average_health_score: number;
  excellent_count: number;
  healthy_count: number;
  at_risk_count: number;
  critical_count: number;
  recent_events_count: number;
}
