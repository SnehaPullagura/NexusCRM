import { Customer } from './crm';

export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'UNQUALIFIED' | 'CONVERTED';
export type LeadSource =
  | 'WEBSITE'
  | 'ORGANIC_SEARCH'
  | 'PAID_ADS'
  | 'REFERRAL'
  | 'COLD_OUTREACH'
  | 'EVENT_CONFERENCE'
  | 'PARTNER'
  | 'OTHER';
export type LeadPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface Lead {
  id: string;
  organization_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone?: string;
  company_name: string;
  job_title?: string;
  status: LeadStatus;
  source: LeadSource;
  priority: LeadPriority;
  score: number;
  estimated_budget: number;
  industry?: string;
  city?: string;
  country: string;
  notes?: string;
  assigned_to_id?: string;
  converted_customer_id?: string;
  converted_contact_id?: string;
  converted_opportunity_id?: string;
  converted_at?: string;
  created_at: string;
  updated_at: string;
}

export interface LeadCreatePayload {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  company_name: string;
  job_title?: string;
  status?: LeadStatus;
  source?: LeadSource;
  priority?: LeadPriority;
  estimated_budget?: number;
  industry?: string;
  city?: string;
  country?: string;
  notes?: string;
}

export interface LeadConvertPayload {
  opportunity_title?: string;
  pipeline_id?: string;
  opportunity_amount?: number;
  expected_close_date?: string;
}

export interface LeadConvertResult {
  lead_id: string;
  customer_id: string;
  customer_name: string;
  contact_id: string;
  contact_name: string;
  opportunity_id?: string;
  opportunity_title?: string;
}

export interface LeadStats {
  total_leads: number;
  new_leads: number;
  qualified_leads: number;
  converted_leads: number;
  average_score: number;
}

export interface Stage {
  id: string;
  pipeline_id: string;
  name: string;
  order_index: number;
  win_probability: number;
  is_won_stage: boolean;
  is_lost_stage: boolean;
  color: string;
  created_at: string;
}

export interface Pipeline {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  is_default: boolean;
  is_active: boolean;
  created_at: string;
  stages: Stage[];
}

export type OpportunityStatus = 'OPEN' | 'WON' | 'LOST' | 'ABANDONED';

export interface Opportunity {
  id: string;
  organization_id: string;
  title: string;
  customer_id: string;
  pipeline_id: string;
  stage_id: string;
  primary_contact_id?: string;
  assigned_to_id?: string;
  amount: number;
  win_probability: number;
  weighted_amount: number;
  expected_close_date?: string;
  actual_close_date?: string;
  status: OpportunityStatus;
  win_loss_reason?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  stage?: Stage;
}

export interface OpportunityCreatePayload {
  title: string;
  customer_id: string;
  pipeline_id: string;
  stage_id: string;
  amount: number;
  win_probability?: number;
  expected_close_date?: string;
  notes?: string;
}

export interface KanbanColumn {
  stage: Stage;
  opportunities: Opportunity[];
  total_amount: number;
  weighted_amount: number;
  count: number;
}

export interface KanbanBoard {
  pipeline_id: string;
  pipeline_name: string;
  columns: KanbanColumn[];
  total_pipeline_value: number;
  total_weighted_value: number;
  total_deals_count: number;
}

export interface PipelineMetrics {
  total_pipeline_value: number;
  weighted_forecast_value: number;
  total_open_deals: number;
  won_deals_count: number;
  won_revenue: number;
  win_rate_percentage: number;
}
