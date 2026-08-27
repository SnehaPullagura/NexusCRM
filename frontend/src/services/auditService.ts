import { api } from './apiClient';
import {
  AuditLog,
  DataAnonymizationRequest,
  DataAnonymizationResponse,
  SecurityComplianceSummary,
} from '../types/audit';
import { PaginatedResponse } from '../types/api';

export const auditService = {
  getLogs: async (params?: {
    action?: string;
    entity_type?: string;
    page?: number;
    page_size?: number;
  }): Promise<PaginatedResponse<AuditLog>> => {
    const res = await api.get<AuditLog[]>('/audit/logs', { params });
    // Handle both PaginatedResponse shape and array
    return (res as unknown) as PaginatedResponse<AuditLog>;
  },

  getEntityHistory: async (entityType: string, entityId: string): Promise<AuditLog[]> => {
    const res = await api.get<AuditLog[]>(`/audit/entity/${entityType}/${entityId}`);
    return res.data;
  },

  getSecuritySummary: async (): Promise<SecurityComplianceSummary> => {
    const res = await api.get<SecurityComplianceSummary>('/audit/security-summary');
    return res.data;
  },

  anonymizeCustomer: async (payload: DataAnonymizationRequest): Promise<DataAnonymizationResponse> => {
    const res = await api.post<DataAnonymizationResponse>('/audit/anonymize', payload);
    return res.data;
  },

  exportAuditCsvUrl: (): string => {
    return '/api/v1/audit/export';
  },
};
