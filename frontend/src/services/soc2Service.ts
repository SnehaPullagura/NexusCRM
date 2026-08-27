import { api } from './apiClient';

export interface SOC2ControlEvidence {
  id: string;
  organization_id: string;
  control_code: string;
  control_name: string;
  trust_service_category: string;
  status: 'COMPLIANT' | 'AT_RISK' | 'NON_COMPLIANT';
  automated_evidence_summary: string;
  evidence_payload: Record<string, any>;
  last_evaluated_at: string;
}

export interface SOC2AuditSummary {
  overall_compliance_percentage: number;
  total_controls_tracked: number;
  compliant_controls_count: number;
  at_risk_count: number;
  non_compliant_count: number;
  last_continuous_scan: string;
}

export const soc2Service = {
  getSummary: async (): Promise<SOC2AuditSummary> => {
    const res = await api.get<{ success: boolean; data: SOC2AuditSummary }>('/soc2-evidence/summary');
    return res.data.data;
  },

  listControls: async (): Promise<SOC2ControlEvidence[]> => {
    const res = await api.get<{ success: boolean; data: SOC2ControlEvidence[] }>('/soc2-evidence/controls');
    return res.data.data;
  },
};
