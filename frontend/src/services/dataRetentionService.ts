import { api } from './apiClient';

export interface RetentionPolicy {
  id: string;
  organization_id: string;
  target_entity: 'AUDIT_LOGS' | 'TELEPHONY_RECORDINGS' | 'CLOSED_OPPORTUNITIES' | 'COMMUNICATION_EMAILS';
  retention_days: number;
  archive_to_cold_storage: boolean;
  legal_hold_override: boolean;
  compliance_standard: string;
  is_active: boolean;
  created_at: string;
}

export interface ArchiveJobResult {
  policy_id: string;
  target_entity: string;
  records_archived: number;
  storage_freed_mb: number;
  status: string;
}

export const dataRetentionService = {
  listPolicies: async (): Promise<RetentionPolicy[]> => {
    const res = await api.get<{ success: boolean; data: RetentionPolicy[] }>('/data-retention/policies');
    return res.data.data;
  },

  createPolicy: async (payload: Partial<RetentionPolicy>): Promise<RetentionPolicy> => {
    const res = await api.post<{ success: boolean; data: RetentionPolicy }>('/data-retention/policies', payload);
    return res.data.data;
  },

  triggerArchive: async (policyId: string): Promise<ArchiveJobResult> => {
    const res = await api.post<{ success: boolean; data: ArchiveJobResult }>(
      `/data-retention/policies/${policyId}/run-archive`
    );
    return res.data.data;
  },
};
