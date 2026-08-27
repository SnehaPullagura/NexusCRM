import { api } from './apiClient';

export interface BuyerIntentSignal {
  id: string;
  organization_id: string;
  company_domain: string;
  company_name: string;
  intent_score: number;
  surge_level: 'LOW' | 'MODERATE' | 'HIGH' | 'SURGING';
  researched_topics: string[];
  technographic_stack: string[];
  estimated_employee_count: number;
  industry: string;
  headquarters_country: string;
  last_surged_at: string;
}

export interface DomainEnrichmentResult {
  domain: string;
  company_name: string;
  intent_score: number;
  surge_level: string;
  industry: string;
  employee_count: number;
  technologies_detected: string[];
  research_topics: string[];
}

export const intentSignalService = {
  listSignals: async (): Promise<BuyerIntentSignal[]> => {
    const res = await api.get<{ success: boolean; data: BuyerIntentSignal[] }>('/intent-signals/signals');
    return res.data.data;
  },

  enrichDomain: async (domain: string): Promise<DomainEnrichmentResult> => {
    const res = await api.post<{ success: boolean; data: DomainEnrichmentResult }>(
      '/intent-signals/enrich-domain',
      { domain }
    );
    return res.data.data;
  },
};
