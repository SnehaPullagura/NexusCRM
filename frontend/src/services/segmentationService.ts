import { api } from './apiClient';
import {
  NextBestAction,
  NLPSentimentAnalysis,
  SegmentationHubResponse,
} from '../types/segmentation';

export const segmentationService = {
  getOverview: async (): Promise<SegmentationHubResponse> => {
    const res = await api.get<SegmentationHubResponse>('/segmentation/overview');
    return res.data;
  },

  getNextBestActions: async (): Promise<NextBestAction[]> => {
    const res = await api.get<NextBestAction[]>('/segmentation/next-best-actions');
    return res.data;
  },

  analyzeNLP: async (text: string): Promise<NLPSentimentAnalysis> => {
    const res = await api.post<NLPSentimentAnalysis>('/segmentation/nlp-analyze', { text });
    return res.data;
  },

  completeAction: async (actionId: string): Promise<any> => {
    const res = await api.post<any>(`/segmentation/nba/${actionId}/complete`, {});
    return res.data;
  },
};
