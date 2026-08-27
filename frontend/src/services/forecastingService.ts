import { api } from './apiClient';
import {
  ForecastingStudioResponse,
  ScenarioSimulationRequest,
  ScenarioSimulationResult,
} from '../types/forecasting';

export const forecastingService = {
  getStudioData: async (): Promise<ForecastingStudioResponse> => {
    const res = await api.get<ForecastingStudioResponse>('/forecasting/studio');
    return res.data;
  },

  simulateScenario: async (
    payload: ScenarioSimulationRequest
  ): Promise<ScenarioSimulationResult> => {
    const res = await api.post<ScenarioSimulationResult>('/forecasting/scenario', payload);
    return res.data;
  },
};
