import { api } from './apiClient';

export interface PredictiveDealScore {
  id: string;
  organization_id: string;
  opportunity_id: string;
  win_probability: number;
  predicted_deal_value: number;
  top_positive_factors: string[];
  top_negative_factors: string[];
  recommended_next_action: string;
  scored_at: string;
}

export interface CustomerChurnAlert {
  id: string;
  organization_id: string;
  customer_id: string;
  churn_probability: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  risk_drivers: string[];
  mitigation_playbook: string;
  is_resolved: boolean;
  created_at: string;
}

export const aiEngineService = {
  scoreDeal: async (payload: {
    opportunity_id: string;
    stage_name: string;
    amount: number;
    days_in_current_stage?: number;
    contact_touchpoint_count?: number;
    champion_identified?: boolean;
  }): Promise<PredictiveDealScore> => {
    const res = await api.post<{ success: boolean; data: PredictiveDealScore }>(
      '/ai-engine/score-deal',
      payload
    );
    return res.data.data;
  },

  listChurnAlerts: async (): Promise<CustomerChurnAlert[]> => {
    const res = await api.get<{ success: boolean; data: CustomerChurnAlert[] }>('/ai-engine/churn-alerts');
    return res.data.data;
  },
};
