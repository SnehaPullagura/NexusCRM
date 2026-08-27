import { api } from './apiClient';

export interface Pricebook {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  currency: string;
  is_standard: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PricebookEntry {
  id: string;
  pricebook_id: string;
  product_id: string;
  unit_price: number;
  list_price: number;
  min_price?: number;
  is_active: boolean;
  created_at: string;
}

export const pricebookService = {
  listPricebooks: async (): Promise<Pricebook[]> => {
    const res = await api.get<{ success: boolean; data: Pricebook[] }>('/pricebooks');
    return res.data.data;
  },

  createPricebook: async (payload: Partial<Pricebook>): Promise<Pricebook> => {
    const res = await api.post<{ success: boolean; data: Pricebook }>('/pricebooks', payload);
    return res.data.data;
  },

  getPricebook: async (id: string): Promise<Pricebook> => {
    const res = await api.get<{ success: boolean; data: Pricebook }>(`/pricebooks/${id}`);
    return res.data.data;
  },

  listEntries: async (pbId: string): Promise<PricebookEntry[]> => {
    const res = await api.get<{ success: boolean; data: PricebookEntry[] }>(`/pricebooks/${pbId}/entries`);
    return res.data.data;
  },

  addEntry: async (pbId: string, payload: Partial<PricebookEntry>): Promise<PricebookEntry> => {
    const res = await api.post<{ success: boolean; data: PricebookEntry }>(
      `/pricebooks/${pbId}/entries`,
      payload
    );
    return res.data.data;
  },
};
