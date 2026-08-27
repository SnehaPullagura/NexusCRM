import { api } from './apiClient';

export interface CustomerHealthRecord {
  id: string;
  organization_id: string;
  customer_id: string;
  customer_name: string;
  composite_health_score: number;
  health_category: 'CHAMPION' | 'HEALTHY' | 'NEUTRAL' | 'AT_RISK' | 'CRITICAL_CHURN';
  license_utilization_pct: number;
  support_ticket_urgency: string;
  days_since_last_login: number;
  nps_score: number;
  risk_factors: string[];
  suggested_playbook_action: string;
  calculated_at: string;
}

export const customerHealthService = {
  listRadar: async (): Promise<CustomerHealthRecord[]> => {
    const res = await api.get<{ success: boolean; data: CustomerHealthRecord[] }>('/customer-health/radar');
    return res.data.data;
  },
};
