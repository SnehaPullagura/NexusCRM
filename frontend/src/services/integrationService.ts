import { api } from './apiClient';
import {
  IntegrationConfig,
  IntegrationConnectPayload,
  IntegrationDirectoryItem,
  IntegrationSyncLog,
} from '../types/integrations';

export const integrationService = {
  getDirectory: async (): Promise<IntegrationDirectoryItem[]> => {
    const res = await api.get<{ success: boolean; data: IntegrationDirectoryItem[] }>('/integrations/directory');
    return res.data.data;
  },

  connect: async (payload: IntegrationConnectPayload): Promise<IntegrationConfig> => {
    const res = await api.post<{ success: boolean; data: IntegrationConfig }>('/integrations/connect', payload);
    return res.data.data;
  },

  disconnect: async (configId: string): Promise<void> => {
    await api.delete(`/integrations/${configId}`);
  },

  triggerSync: async (configId: string, entityTypes?: string[]): Promise<any> => {
    const res = await api.post<{ success: boolean; data: any }>(`/integrations/${configId}/sync`, { entity_types: entityTypes });
    return res.data.data;
  },

  getSyncLogs: async (configId?: string): Promise<IntegrationSyncLog[]> => {
    const res = await api.get<{ success: boolean; data: IntegrationSyncLog[] }>('/integrations/logs', {
      params: configId ? { config_id: configId } : undefined,
    });
    return res.data.data;
  },
};
