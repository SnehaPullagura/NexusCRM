import { User } from './auth';

export type CustomerTier = 'TIER_1' | 'TIER_2' | 'TIER_3' | 'ENTERPRISE';
export type CustomerStatus = 'LEAD' | 'PROSPECT' | 'ACTIVE_CUSTOMER' | 'CHURN_RISK' | 'CHURNED' | 'VIP';

export interface Customer {
  id: string;
  organization_id: string;
  name: string;
  industry?: string | null;
  tier: CustomerTier;
  status: CustomerStatus;
  website?: string | null;
  phone?: string | null;
  email?: string | null;
  annual_revenue: number;
  employee_count: number;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country: string;
  postal_code?: string | null;
  health_score: number;
  churn_risk_score: number;
  tags?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomerDetail extends Customer {
  contacts_count: number;
  activities_count: number;
  total_pipeline_value: number;
}

export interface CustomerStats {
  total_customers: number;
  active_customers: number;
  churn_risk_customers: number;
  total_annual_revenue: number;
  average_health_score: number;
}

export interface CustomerCreatePayload {
  name: string;
  industry?: string;
  tier?: CustomerTier;
  status?: CustomerStatus;
  website?: string;
  phone?: string;
  email?: string;
  annual_revenue?: number;
  employee_count?: number;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  tags?: string;
  notes?: string;
}

export interface CustomerUpdatePayload extends Partial<CustomerCreatePayload> {
  health_score?: number;
  churn_risk_score?: number;
}

export interface Contact {
  id: string;
  organization_id: string;
  customer_id?: string | null;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone?: string | null;
  job_title?: string | null;
  department?: string | null;
  is_primary: boolean;
  is_decision_maker: boolean;
  linkedin_url?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactDetail extends Contact {
  customer_name?: string | null;
}

export interface ContactCreatePayload {
  customer_id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  job_title?: string;
  department?: string;
  is_primary?: boolean;
  is_decision_maker?: boolean;
  linkedin_url?: string;
  notes?: string;
}

export interface ContactUpdatePayload extends Partial<ContactCreatePayload> {}

export type ActivityType = 'CALL' | 'EMAIL' | 'MEETING' | 'NOTE' | 'TASK' | 'DEMO' | 'STATUS_CHANGE';

export interface Activity {
  id: string;
  organization_id: string;
  activity_type: ActivityType;
  title: string;
  description?: string | null;
  duration_minutes?: number;
  performed_at: string;
  performed_by_id: string;
  customer_id?: string | null;
  contact_id?: string | null;
  opportunity_id?: string | null;
  metadata_json?: string | null;
  created_at: string;
  performed_by?: User;
}

export interface ActivityCreatePayload {
  activity_type: ActivityType;
  title: string;
  description?: string;
  duration_minutes?: number;
  performed_at?: string;
  customer_id?: string;
  contact_id?: string;
  opportunity_id?: string;
  metadata_json?: string;
}
