import { api } from './apiClient';

export interface DLPRule {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  pattern_category: string;
  regex_pattern: string;
  strategy: 'HASH_SHA256' | 'REDACT_FULL' | 'PARTIAL_MASK' | 'TOKENIZE';
  is_active: boolean;
  created_at: string;
}

export interface TestRedactionResult {
  original_text: string;
  redacted_text: string;
  detected_patterns_count: number;
  matched_rules: string[];
}

export const dlpService = {
  listRules: async (): Promise<DLPRule[]> => {
    const res = await api.get<{ success: boolean; data: DLPRule[] }>('/dlp-engine/rules');
    return res.data.data;
  },

  createRule: async (payload: Partial<DLPRule>): Promise<DLPRule> => {
    const res = await api.post<{ success: boolean; data: DLPRule }>('/dlp-engine/rules', payload);
    return res.data.data;
  },

  testRedaction: async (rawPayload: string): Promise<TestRedactionResult> => {
    const res = await api.post<{ success: boolean; data: TestRedactionResult }>(
      '/dlp-engine/test-redaction',
      { raw_payload: rawPayload }
    );
    return res.data.data;
  },

  deleteRule: async (id: string): Promise<void> => {
    await api.delete(`/dlp-engine/rules/${id}`);
  },
};
