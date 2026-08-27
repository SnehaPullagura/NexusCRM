import { api } from './apiClient';

export interface CallSession {
  id: string;
  organization_id: string;
  customer_id?: string;
  contact_id?: string;
  rep_user_id: string;
  direction: 'INBOUND' | 'OUTBOUND';
  status: 'COMPLETED' | 'MISSED' | 'BUSY' | 'VOICEMAIL' | 'IN_PROGRESS';
  phone_number: string;
  duration_seconds: number;
  recording_url?: string;
  transcription_text?: string;
  sentiment_score: number;
  sentiment_label: string;
  call_notes?: string;
  tags: string[];
  started_at: string;
  ended_at?: string;
}

export interface TelephonyMetrics {
  total_calls_today: number;
  total_duration_minutes: number;
  average_duration_seconds: number;
  positive_sentiment_percentage: number;
  answer_rate_percentage: number;
}

export const telephonyService = {
  getMetrics: async (): Promise<TelephonyMetrics> => {
    const res = await api.get<{ success: boolean; data: TelephonyMetrics }>('/telephony/metrics');
    return res.data.data;
  },

  listCalls: async (customerId?: string): Promise<CallSession[]> => {
    const res = await api.get<{ success: boolean; data: CallSession[] }>('/telephony/calls', {
      params: { customer_id: customerId },
    });
    return res.data.data;
  },

  logCall: async (payload: {
    customer_id?: string;
    phone_number: string;
    direction?: string;
    duration_seconds?: number;
    call_notes?: string;
    transcription_text?: string;
    tags?: string[];
  }): Promise<CallSession> => {
    const res = await api.post<{ success: boolean; data: CallSession }>('/telephony/calls', payload);
    return res.data.data;
  },
};
