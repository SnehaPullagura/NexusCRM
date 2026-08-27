import { api } from './apiClient';

export interface WebhookSubscription {
  id: string;
  organization_id: string;
  target_url: string;
  description?: string;
  event_topics: string[];
  secret_token: string;
  status: 'ACTIVE' | 'PAUSED' | 'DISABLED';
  retry_limit: number;
  custom_headers: Record<string, string>;
  created_at: string;
  updated_at: string;
}

export interface WebhookDeliveryLog {
  id: string;
  subscription_id: string;
  organization_id: string;
  event_topic: string;
  payload: Record<string, any>;
  http_status_code?: number;
  response_body?: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED_RETRYING' | 'DEAD_LETTER';
  attempt_count: number;
  execution_time_ms: number;
  delivered_at: string;
}

export const webhookService = {
  listSubscriptions: async (): Promise<WebhookSubscription[]> => {
    const res = await api.get<{ success: boolean; data: WebhookSubscription[] }>('/webhooks/subscriptions');
    return res.data.data;
  },

  createSubscription: async (payload: {
    target_url: string;
    description?: string;
    event_topics: string[];
    retry_limit?: number;
  }): Promise<WebhookSubscription> => {
    const res = await api.post<{ success: boolean; data: WebhookSubscription }>(
      '/webhooks/subscriptions',
      payload
    );
    return res.data.data;
  },

  deleteSubscription: async (id: string): Promise<void> => {
    await api.delete(`/webhooks/subscriptions/${id}`);
  },

  testDispatch: async (payload: {
    subscription_id: string;
    event_topic?: string;
    sample_payload?: Record<string, any>;
  }): Promise<WebhookDeliveryLog> => {
    const res = await api.post<{ success: boolean; data: WebhookDeliveryLog }>(
      '/webhooks/test-dispatch',
      payload
    );
    return res.data.data;
  },

  listDeliveries: async (): Promise<WebhookDeliveryLog[]> => {
    const res = await api.get<{ success: boolean; data: WebhookDeliveryLog[] }>('/webhooks/deliveries');
    return res.data.data;
  },
};
