import { api } from './apiClient';
import {
  ImportDryRunResponse,
  ImportEntityType,
  ImportJobResponse,
  WebhookDeliveryResponse,
  WebhookSubscription,
  WebhookSubscriptionCreate,
} from '../types/dataPipeline';

export const dataPipelineService = {
  dryRunImport: async (
    entityType: ImportEntityType,
    csvContent: string,
    fieldMapping?: Record<string, string>
  ): Promise<ImportDryRunResponse> => {
    const res = await api.post<ImportDryRunResponse>('/data-pipeline/import/dry-run', {
      entity_type: entityType,
      csv_content: csvContent,
      field_mapping: fieldMapping,
    });
    return res.data;
  },

  executeImport: async (
    entityType: ImportEntityType,
    csvContent: string,
    filename: string = 'data_import.csv',
    fieldMapping?: Record<string, string>
  ): Promise<ImportJobResponse> => {
    const res = await api.post<ImportJobResponse>('/data-pipeline/import/execute', {
      entity_type: entityType,
      csv_content: csvContent,
      filename,
      field_mapping: fieldMapping,
    });
    return res.data;
  },

  listImportJobs: async (): Promise<ImportJobResponse[]> => {
    const res = await api.get<ImportJobResponse[]>('/data-pipeline/import/jobs');
    return res.data;
  },

  listWebhooks: async (): Promise<WebhookSubscription[]> => {
    const res = await api.get<WebhookSubscription[]>('/data-pipeline/webhooks');
    return res.data;
  },

  createWebhook: async (payload: WebhookSubscriptionCreate): Promise<WebhookSubscription> => {
    const res = await api.post<WebhookSubscription>('/data-pipeline/webhooks', payload);
    return res.data;
  },

  deleteWebhook: async (id: string): Promise<void> => {
    await api.delete(`/data-pipeline/webhooks/${id}`);
  },

  testWebhook: async (
    subscriptionId: string,
    eventName: string = 'customer.created'
  ): Promise<WebhookDeliveryResponse[]> => {
    const res = await api.post<WebhookDeliveryResponse[]>('/data-pipeline/webhooks/test', {
      subscription_id: subscriptionId,
      event_name: eventName,
    });
    return res.data;
  },
};
