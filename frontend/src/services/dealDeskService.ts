import { api } from './apiClient';

export interface DealDeskRequest {
  id: string;
  organization_id: string;
  opportunity_id: string;
  opportunity_name: string;
  requested_by_user_id: string;
  contract_value: number;
  standard_list_price: number;
  discount_percentage: number;
  gross_margin_percentage: number;
  non_standard_terms: string[];
  business_justification: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'ESCALATED_VP';
  approval_notes?: string;
  approved_by_user_id?: string;
  created_at: string;
  resolved_at?: string;
}

export const dealDeskService = {
  listRequests: async (status?: string): Promise<DealDeskRequest[]> => {
    const res = await api.get<{ success: boolean; data: DealDeskRequest[] }>('/deal-desk/requests', {
      params: { approval_status: status },
    });
    return res.data.data;
  },

  createRequest: async (payload: Partial<DealDeskRequest>): Promise<DealDeskRequest> => {
    const res = await api.post<{ success: boolean; data: DealDeskRequest }>('/deal-desk/requests', payload);
    return res.data.data;
  },

  decideRequest: async (
    reqId: string,
    decision: { status: string; approval_notes?: string }
  ): Promise<DealDeskRequest> => {
    const res = await api.post<{ success: boolean; data: DealDeskRequest }>(
      `/deal-desk/requests/${reqId}/decision`,
      decision
    );
    return res.data.data;
  },
};
