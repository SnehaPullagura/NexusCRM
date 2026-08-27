import { api } from './apiClient';

export interface DomainEventRecord {
  id: string;
  organization_id: string;
  stream_type: 'OPPORTUNITY' | 'CUSTOMER' | 'QUOTE' | 'CONTRACT' | 'BILLING';
  aggregate_id: string;
  event_name: string;
  version: number;
  event_payload: Record<string, any>;
  actor_user_id: string;
  occurred_at: string;
}

export const eventStoreService = {
  listEvents: async (streamType?: string, aggregateId?: string): Promise<DomainEventRecord[]> => {
    const res = await api.get<{ success: boolean; data: DomainEventRecord[] }>('/event-store/events', {
      params: { stream_type: streamType, aggregate_id: aggregateId },
    });
    return res.data.data;
  },

  appendEvent: async (payload: {
    stream_type: string;
    aggregate_id: string;
    event_name: string;
    event_payload: Record<string, any>;
  }): Promise<DomainEventRecord> => {
    const res = await api.post<{ success: boolean; data: DomainEventRecord }>('/event-store/events', payload);
    return res.data.data;
  },
};
