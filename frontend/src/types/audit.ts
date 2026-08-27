export type AuditActionType =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'STATUS_CHANGE'
  | 'ANONYMIZE'
  | 'EXPORT';

export interface AuditLog {
  id: string;
  organization_id: string;
  user_id: string;
  user_email: string;
  action: AuditActionType;
  entity_type: string;
  entity_id: string;
  entity_name?: string;
  before_state?: Record<string, any>;
  after_state?: Record<string, any>;
  diff?: Record<string, { old: any; new: any }>;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export interface SecurityComplianceSummary {
  total_audit_events_30d: number;
  tracked_entity_types: string[];
  masked_fields_count: number;
  active_rate_limit_policy: string;
  soc2_compliance_status: string;
  gdpr_article_17_pipeline: string;
  last_compliance_snapshot: string;
}

export interface DataAnonymizationRequest {
  customer_id: string;
  reason?: string;
}

export interface DataAnonymizationResponse {
  success: boolean;
  customer_id: string;
  redacted_records_count: number;
  anonymized_at: string;
  message: string;
}
