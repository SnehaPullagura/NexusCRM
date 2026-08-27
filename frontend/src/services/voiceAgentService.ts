import { api } from './apiClient';

export interface LiveCallCue {
  id: string;
  organization_id: string;
  call_id: string;
  transcript_snippet: string;
  objection_type: 'PRICING_BUDGET' | 'COMPETITOR_MENTION' | 'SECURITY_COMPLIANCE' | 'IMPLEMENTATION_TIMELINE';
  suggested_rebuttal: string;
  confidence_score: number;
  detected_at: string;
}

export interface RepSpeechMetrics {
  wpm_speed: number;
  talk_listen_ratio_rep: number;
  talk_listen_ratio_prospect: number;
  filler_words_count: number;
  sentiment_index: number;
}

export const voiceAgentService = {
  listCues: async (callId?: string): Promise<LiveCallCue[]> => {
    const res = await api.get<{ success: boolean; data: LiveCallCue[] }>('/voice-agent/cues', {
      params: { call_id: callId },
    });
    return res.data.data;
  },

  analyzeSnippet: async (callId: string, snippet: string): Promise<LiveCallCue> => {
    const res = await api.post<{ success: boolean; data: LiveCallCue }>('/voice-agent/analyze-snippet', {
      call_id: callId,
      transcript_snippet: snippet,
    });
    return res.data.data;
  },

  getSpeechMetrics: async (): Promise<RepSpeechMetrics> => {
    const res = await api.get<{ success: boolean; data: RepSpeechMetrics }>('/voice-agent/speech-metrics');
    return res.data.data;
  },
};
