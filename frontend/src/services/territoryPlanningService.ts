import { api } from './apiClient';

export interface TerritoryQuotaPlan {
  id: string;
  organization_id: string;
  fiscal_year: number;
  name: string;
  description?: string;
  total_annual_quota: number;
  gini_fairness_index: number;
  allocations: Array<{
    rep_name: string;
    assigned_territory: string;
    annual_quota: number;
    account_count: number;
  }>;
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  created_at: string;
  updated_at: string;
}

export interface OptimizeBalancingResult {
  original_gini_index: number;
  optimized_gini_index: number;
  improvement_percentage: number;
  recommended_allocations: Array<{
    rep_name: string;
    assigned_accounts_count: number;
    total_pipeline_value: number;
    annual_quota_target: number;
    projected_attainment: number;
  }>;
}

export const territoryPlanningService = {
  listPlans: async (): Promise<TerritoryQuotaPlan[]> => {
    const res = await api.get<{ success: boolean; data: TerritoryQuotaPlan[] }>('/territory-planning/plans');
    return res.data.data;
  },

  createPlan: async (payload: Partial<TerritoryQuotaPlan>): Promise<TerritoryQuotaPlan> => {
    const res = await api.post<{ success: boolean; data: TerritoryQuotaPlan }>(
      '/territory-planning/plans',
      payload
    );
    return res.data.data;
  },

  optimizeBalancing: async (payload: {
    territory_accounts: Array<Record<string, any>>;
    target_rep_count: number;
  }): Promise<OptimizeBalancingResult> => {
    const res = await api.post<{ success: boolean; data: OptimizeBalancingResult }>(
      '/territory-planning/optimize',
      payload
    );
    return res.data.data;
  },

  deletePlan: async (id: string): Promise<void> => {
    await api.delete(`/territory-planning/plans/${id}`);
  },
};
