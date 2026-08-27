import { api } from './apiClient';
import { PaginatedResponse, PaginationParams } from '../types/api';
import {
  CommunicationChannel,
  CommunicationDirection,
  CommunicationMessage,
  CommunicationStats,
  MessageSendPayload,
  MessageTemplate,
  TemplatePreviewPayload,
  TemplatePreviewResult,
} from '../types/communications';

export const communicationService = {
  // Templates
  listTemplates: async (): Promise<MessageTemplate[]> => {
    const res = await api.get<MessageTemplate[]>('/communications/templates');
    return res.data;
  },

  createTemplate: async (payload: Partial<MessageTemplate>): Promise<MessageTemplate> => {
    const res = await api.post<MessageTemplate>('/communications/templates', payload);
    return res.data;
  },

  previewTemplate: async (payload: TemplatePreviewPayload): Promise<TemplatePreviewResult> => {
    const res = await api.post<TemplatePreviewResult>('/communications/templates/preview', payload);
    return res.data;
  },

  // Messages
  listMessages: async (
    params?: PaginationParams & {
      channel?: CommunicationChannel;
      direction?: CommunicationDirection;
      customer_id?: string;
      contact_id?: string;
      opportunity_id?: string;
    }
  ): Promise<PaginatedResponse<CommunicationMessage>> => {
    return await api.getPaginated<CommunicationMessage>('/communications/messages', params);
  },

  sendMessage: async (payload: MessageSendPayload): Promise<CommunicationMessage> => {
    const res = await api.post<CommunicationMessage>('/communications/send', payload);
    return res.data;
  },

  getStats: async (): Promise<CommunicationStats> => {
    const res = await api.get<CommunicationStats>('/communications/stats');
    return res.data;
  },
};
