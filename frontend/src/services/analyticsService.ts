import { api } from './apiClient';
import {
  ExecutiveDashboardResponse,
  FunnelStage,
  PipelineVelocity,
  RepPerformance,
  ReportExportFormat,
  ReportType,
} from '../types/analytics';

export const analyticsService = {
  getDashboard: async (): Promise<ExecutiveDashboardResponse> => {
    const res = await api.get<ExecutiveDashboardResponse>('/analytics/dashboard');
    return res.data;
  },

  getVelocity: async (): Promise<PipelineVelocity> => {
    const res = await api.get<PipelineVelocity>('/analytics/velocity');
    return res.data;
  },

  getFunnel: async (): Promise<FunnelStage[]> => {
    const res = await api.get<FunnelStage[]>('/analytics/funnel');
    return res.data;
  },

  getReps: async (): Promise<RepPerformance[]> => {
    const res = await api.get<RepPerformance[]>('/analytics/reps');
    return res.data;
  },

  downloadReport: async (
    reportType: ReportType = 'EXECUTIVE_REVENUE',
    format: ReportExportFormat = 'CSV'
  ): Promise<void> => {
    const token = localStorage.getItem('access_token');
    const orgId = localStorage.getItem('current_org_id') || '00000000-0000-0000-0000-000000000001';

    const url = `/api/v1/analytics/export?report_type=${reportType}&export_format=${format}`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Organization-Id': orgId,
      },
    });

    const blob = await res.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = `nexus_crm_${reportType.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.${format.toLowerCase()}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  },
};
