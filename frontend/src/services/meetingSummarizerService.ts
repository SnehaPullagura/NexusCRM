import { api } from './apiClient';

export interface MeetingSummary {
  id: string;
  organization_id: string;
  meeting_title: string;
  attendees: string[];
  meeting_type: 'EXECUTIVE_DISCOVERY' | 'TECHNICAL_DEEP_DIVE' | 'COMMERCIAL_NEGOTIATION' | 'QUARTERLY_BUSINESS_REVIEW';
  executive_summary: string;
  key_decisions: string[];
  action_items: Array<{
    assignee: string;
    task: string;
    due: string;
  }>;
  customer_sentiment_score: number;
  created_at: string;
}

export const meetingSummarizerService = {
  listSummaries: async (): Promise<MeetingSummary[]> => {
    const res = await api.get<{ success: boolean; data: MeetingSummary[] }>('/meeting-summarizer/summaries');
    return res.data.data;
  },

  summarizeMeeting: async (payload: {
    meeting_title: string;
    attendees: string[];
    transcript_text: string;
  }): Promise<MeetingSummary> => {
    const res = await api.post<{ success: boolean; data: MeetingSummary }>(
      '/meeting-summarizer/summarize',
      payload
    );
    return res.data.data;
  },
};
