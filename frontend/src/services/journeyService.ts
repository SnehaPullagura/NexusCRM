import { api } from './apiClient';
import {
  CustomerHealthBreakdown,
  CustomerJourneyResponse,
  JourneyEventType,
  JourneyOverviewStats,
} from '../types/journey';

export const journeyService = {
  getCustomerJourney: async (
    customerId: string,
    eventTypes?: JourneyEventType[],
    limit?: number
  ): Promise<CustomerJourneyResponse> => {
    const params: any = {};
    if (eventTypes && eventTypes.length > 0) {
      params.event_type = eventTypes;
    }
    if (limit) {
      params.limit = limit;
    }
    const res = await api.get<CustomerJourneyResponse>(`/journey/customer/${customerId}`, params);
    return res.data;
  },

  recalculateHealth: async (customerId: string): Promise<CustomerHealthBreakdown> => {
    const res = await api.post<CustomerHealthBreakdown>(
      `/journey/customer/${customerId}/recalculate-health`,
      {}
    );
    return res.data;
  },

  getOverviewStats: async (): Promise<JourneyOverviewStats> => {
    const res = await api.get<JourneyOverviewStats>('/journey/overview');
    return res.data;
  },
};
