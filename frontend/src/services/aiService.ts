import { api } from './apiClient';
import {
  AIIntelligenceHubResponse,
  DealWinProbabilityPrediction,
  LeadScorePrediction,
} from '../types/ai';

export const aiService = {
  getOverview: async (): Promise<AIIntelligenceHubResponse> => {
    const res = await api.get<AIIntelligenceHubResponse>('/ai-insights/overview');
    return res.data;
  },

  scoreLead: async (leadId: string): Promise<LeadScorePrediction> => {
    const res = await api.get<LeadScorePrediction>(`/ai-insights/score-lead/${leadId}`);
    return res.data;
  },

  predictDeal: async (dealId: string): Promise<DealWinProbabilityPrediction> => {
    const res = await api.get<DealWinProbabilityPrediction>(`/ai-insights/predict-deal/${dealId}`);
    return res.data;
  },

  retrainModels: async (): Promise<any> => {
    const res = await api.post<any>('/ai-insights/retrain', {});
    return res.data;
  },
};
