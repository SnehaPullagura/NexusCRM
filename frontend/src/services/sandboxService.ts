import { api } from './apiClient';

export interface TenantSandbox {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  sandbox_type: 'DEVELOPER' | 'STAGING' | 'FULL_COPY';
  status: 'READY' | 'REFRESHING' | 'EXPIRED';
  subdomain_slug: string;
  data_record_count: number;
  created_by: string;
  created_at: string;
  last_refreshed_at: string;
}

export interface SyntheticSeedResult {
  sandbox_id: string;
  customers_created: number;
  opportunities_created: number;
  contacts_created: number;
  quotes_created: number;
  total_records: number;
  status: string;
}

export const sandboxService = {
  listSandboxes: async (): Promise<TenantSandbox[]> => {
    const res = await api.get<{ success: boolean; data: TenantSandbox[] }>('/sandboxes');
    return res.data.data;
  },

  createSandbox: async (payload: Partial<TenantSandbox>): Promise<TenantSandbox> => {
    const res = await api.post<{ success: boolean; data: TenantSandbox }>('/sandboxes', payload);
    return res.data.data;
  },

  seedSyntheticData: async (boxId: string): Promise<SyntheticSeedResult> => {
    const res = await api.post<{ success: boolean; data: SyntheticSeedResult }>(
      `/sandboxes/${boxId}/seed-data`
    );
    return res.data.data;
  },

  deleteSandbox: async (boxId: string): Promise<void> => {
    await api.delete(`/sandboxes/${boxId}`);
  },
};
