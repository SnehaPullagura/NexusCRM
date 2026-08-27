export type IntegrationProvider =
  | 'SLACK'
  | 'SALESFORCE'
  | 'HUBSPOT'
  | 'STRIPE'
  | 'JIRA'
  | 'SENDGRID'
  | 'ZAPIER'
  | 'QUICKBOOKS'
  | 'SNOWFLAKE'
  | 'ZENDESK'
  | 'GOOGLE_WORKSPACE'
  | 'MICROSOFT_365';

export type IntegrationStatus = 'DISCONNECTED' | 'CONNECTED' | 'SYNCING' | 'ERROR' | 'PAUSED';

export type SyncDirection = 'INBOUND' | 'OUTBOUND' | 'BIDIRECTIONAL';

export interface IntegrationDirectoryItem {
  provider: IntegrationProvider;
  name: string;
  category: string;
  description: string;
  icon_name: string;
  is_connected: boolean;
  status: IntegrationStatus;
  config_id?: string;
  last_synced_at?: string;
  supported_sync_directions: SyncDirection[];
  features: string[];
  setup_guide_url: string;
}

export interface IntegrationConfig {
  id: string;
  organization_id: string;
  provider: IntegrationProvider;
  name: string;
  status: IntegrationStatus;
  instance_url?: string;
  sync_direction: SyncDirection;
  sync_frequency_minutes: number;
  field_mappings: Record<string, any>;
  settings: Record<string, any>;
  last_synced_at?: string;
  last_error_message?: string;
  total_sync_count: number;
  created_at: string;
  updated_at: string;
}

export interface IntegrationConnectPayload {
  provider: IntegrationProvider;
  name?: string;
  api_key?: string;
  access_token?: string;
  instance_url?: string;
  sync_direction?: SyncDirection;
  settings?: Record<string, any>;
  field_mappings?: Record<string, any>;
}

export interface IntegrationSyncLog {
  id: string;
  config_id: string;
  organization_id: string;
  provider: IntegrationProvider;
  sync_type: string;
  records_synced: number;
  records_failed: number;
  duration_ms: number;
  status: string;
  error_summary?: string;
  details: Record<string, any>;
  created_at: string;
}
