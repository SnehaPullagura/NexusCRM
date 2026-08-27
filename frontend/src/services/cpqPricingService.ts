import { api } from './apiClient';

export interface PricingRule {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  rule_type: 'VOLUME_TIERED' | 'BUNDLE_DISCOUNT' | 'MULTI_YEAR_PREPAY' | 'CUSTOMER_TIER_DISCOUNT' | 'PROMOTIONAL_OVERRIDE';
  is_active: boolean;
  priority: number;
  min_quantity: number;
  max_quantity?: number;
  discount_percentage: number;
  discount_amount: number;
  created_at: string;
}

export interface CalculatedPricingResult {
  subtotal: number;
  total_discount_amount: number;
  applied_rules: Array<{
    rule_id: string;
    rule_name: string;
    type: string;
    discount_amount: number;
    target: string;
  }>;
  net_total: number;
  effective_discount_percentage: number;
  annual_recurring_total: number;
}

export interface CommissionCalculationResult {
  deal_amount: number;
  current_attainment: number;
  new_attainment: number;
  quota: number;
  attainment_percentage: number;
  base_commission: number;
  accelerated_commission: number;
  spiff_bonus: number;
  total_payout: number;
  effective_rate_percentage: number;
}

export const cpqPricingService = {
  listRules: async (): Promise<PricingRule[]> => {
    const res = await api.get<{ success: boolean; data: PricingRule[] }>('/cpq-pricing/rules');
    return res.data.data;
  },

  createRule: async (payload: Partial<PricingRule>): Promise<PricingRule> => {
    const res = await api.post<{ success: boolean; data: PricingRule }>('/cpq-pricing/rules', payload);
    return res.data.data;
  },

  deleteRule: async (ruleId: string): Promise<void> => {
    await api.delete(`/cpq-pricing/rules/${ruleId}`);
  },

  calculateQuotePricing: async (payload: {
    items: Array<{ product_id: string; quantity: number; unit_price: number }>;
    customer_tier?: string;
    contract_years?: number;
    is_prepaid?: boolean;
  }): Promise<CalculatedPricingResult> => {
    const res = await api.post<{ success: boolean; data: CalculatedPricingResult }>(
      '/cpq-pricing/calculate-quote',
      payload
    );
    return res.data.data;
  },

  calculateCommission: async (payload: {
    rep_user_id: string;
    closed_deal_amount: number;
    current_attainment_arr: number;
  }): Promise<CommissionCalculationResult> => {
    const res = await api.post<{ success: boolean; data: CommissionCalculationResult }>(
      '/cpq-pricing/calculate-commission',
      payload
    );
    return res.data.data;
  },
};
