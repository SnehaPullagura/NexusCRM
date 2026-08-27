import { api } from './apiClient';
import { QuickCommand, SearchEntityType, SearchResponse } from '../types/search';

export const searchService = {
  search: async (
    query: string,
    entityType: SearchEntityType = 'ALL',
    limit: number = 20
  ): Promise<SearchResponse> => {
    if (!query.trim()) {
      return { query: '', total_results: 0, entity_counts: {}, results: [] };
    }
    const res = await api.get<SearchResponse>(
      `/search?q=${encodeURIComponent(query)}&entity_type=${entityType}&limit=${limit}`
    );
    return res.data;
  },

  getCommands: async (): Promise<QuickCommand[]> => {
    const res = await api.get<QuickCommand[]>('/search/commands');
    return res.data;
  },
};
