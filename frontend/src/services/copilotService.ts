import { api } from './apiClient';
import {
  CopilotChatResponse,
  SmartComposeRequest,
  SmartComposeResponse,
  SummarizeNoteRequest,
  SummarizedNoteResponse,
} from '../types/copilot';

export const copilotService = {
  chat: async (message: string, history?: Array<{ role: string; content: string }>): Promise<CopilotChatResponse> => {
    const res = await api.post<CopilotChatResponse>('/copilot/chat', {
      message,
      conversation_history: history,
    });
    return res.data;
  },

  summarizeNotes: async (payload: SummarizeNoteRequest): Promise<SummarizedNoteResponse> => {
    const res = await api.post<SummarizedNoteResponse>('/copilot/summarize-notes', payload);
    return res.data;
  },

  smartCompose: async (payload: SmartComposeRequest): Promise<SmartComposeResponse> => {
    const res = await api.post<SmartComposeResponse>('/copilot/smart-compose', payload);
    return res.data;
  },
};
