import { api } from './apiClient';

export interface ReferralLedgerEntry {
  id: string;
  organization_id: string;
  partner_name: string;
  opportunity_id: string;
  opportunity_name: string;
  deal_amount: number;
  commission_rate_percentage: number;
  payout_amount: number;
  attribution_model: 'FIRST_TOUCH' | 'LAST_TOUCH' | 'LINEAR' | 'W_SHAPED';
  is_settled: boolean;
  created_at: string;
}

export interface AttributionSimulationResult {
  first_touch_allocation: Record<string, number>;
  last_touch_allocation: Record<string, number>;
  linear_allocation: Record<string, number>;
  w_shaped_allocation: Record<string, number>;
}

export const referralService = {
  listLedger: async (): Promise<ReferralLedgerEntry[]> => {
    const res = await api.get<{ success: boolean; data: ReferralLedgerEntry[] }>('/referrals/ledger');
    return res.data.data;
  },

  simulateAttribution: async (dealValue: number): Promise<AttributionSimulationResult> => {
    const res = await api.post<{ success: boolean; data: AttributionSimulationResult }>(
      '/referrals/simulate-attribution',
      { deal_value: dealValue }
    );
    return res.data.data;
  },
};
