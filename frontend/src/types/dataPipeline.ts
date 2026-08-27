export type ImportEntityType = 'CUSTOMERS' | 'CONTACTS' | 'LEADS' | 'PRODUCTS';

export type ImportJobStatus = 'PENDING' | 'VALIDATING' | 'COMPLETED' | 'FAILED';

export interface RowError {
  row_index: number;
  field?: string;
  message: string;
}

export interface ImportDryRunResponse {
  entity_type: ImportEntityType;
  total_rows: number;
  valid_rows_count: number;
  invalid_rows_count: number;
  errors: RowError[];
  preview_data: Array<Record<string, any>>;
  detected_headers: string[];
}

export interface ImportJobResponse {
  id: string;
  organization_id: string;
  entity_type: ImportEntityType;
  status: ImportJobStatus;
  filename: string;
  total_rows: number;
  imported_rows: number;
  failed_rows: number;
  error_log?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface WebhookSubscription {
  id: string;
  organization_id: string;
  name: string;
  target_url: string;
  secret: string;
  events: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WebhookSubscriptionCreate {
  name: string;
  target_url: string;
  events: string[];
  secret?: string;
  is_active?: boolean;
}

export interface WebhookDeliveryResponse {
  id: string;
  subscription_id: string;
  event_name: string;
  payload: Record<string, any>;
  response_status?: number;
  response_body?: string;
  attempt_count: number;
  is_success: boolean;
  delivered_at?: string;
  created_at: string;
}
