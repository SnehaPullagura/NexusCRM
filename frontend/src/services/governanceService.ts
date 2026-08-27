import { api } from './apiClient';

export interface RetentionPolicy {
  id: string;
  organization_id: string;
  entity_name: string;
  retention_period_days: number;
  action_on_expiry: string;
  is_active: boolean;
  created_at: string;
}

export interface ComplianceScanResult {
  id: string;
  organization_id: string;
  standard: 'SOC2_TYPE2' | 'GDPR_EU' | 'HIPAA_HEALTH' | 'ISO_27001' | 'PCI_DSS' | 'CCPA_CPRA';
  status: 'PASSED' | 'WARNINGS_FOUND' | 'CRITICAL_BREACH' | 'IN_PROGRESS';
  score_percentage: number;
  passed_controls: number;
  failed_controls: number;
  findings: Array<Record<string, any>>;
  remediation_steps: string[];
  scanned_at: string;
}

export interface DataResidencyConfig {
  primary_region: string;
  backup_region: string;
  encryption_at_rest: string;
  encryption_in_transit: string;
  cross_border_transfer_allowed: boolean;
  audit_logging_retained_years: number;
}

export const governanceService = {
  listPolicies: async (): Promise<RetentionPolicy[]> => {
    const res = await api.get<{ success: boolean; data: RetentionPolicy[] }>('/governance/policies');
    return res.data.data;
  },

  createPolicy: async (payload: Partial<RetentionPolicy>): Promise<RetentionPolicy> => {
    const res = await api.post<{ success: boolean; data: RetentionPolicy }>('/governance/policies', payload);
    return res.data.data;
  },

  deletePolicy: async (id: string): Promise<void> => {
    await api.delete(`/governance/policies/${id}`);
  },

  triggerScan: async (standard: string): Promise<ComplianceScanResult> => {
    const res = await api.post<{ success: boolean; data: ComplianceScanResult }>(`/governance/scan/${standard}`);
    return res.data.data;
  },

  listScans: async (): Promise<ComplianceScanResult[]> => {
    const res = await api.get<{ success: boolean; data: ComplianceScanResult[] }>('/governance/scans');
    return res.data.data;
  },

  getResidencyConfig: async (): Promise<DataResidencyConfig> => {
    const res = await api.get<{ success: boolean; data: DataResidencyConfig }>('/governance/residency');
    return res.data.data;
  },
};
