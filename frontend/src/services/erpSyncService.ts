import { api } from './apiClient';

export interface ErpJournalEntry {
  id: string;
  organization_id: string;
  erp_system_name: string;
  journal_entry_number: string;
  invoice_id: string;
  customer_name: string;
  amount: number;
  currency: string;
  gl_debit_account: string;
  gl_credit_account: string;
  status: 'SYNCED' | 'PENDING_POST' | 'VALIDATION_ERROR';
  synced_at: string;
}

export const erpSyncService = {
  listJournals: async (): Promise<ErpJournalEntry[]> => {
    const res = await api.get<{ success: boolean; data: ErpJournalEntry[] }>('/erp-sync/journals');
    return res.data.data;
  },

  postJournal: async (payload: {
    invoice_id: string;
    customer_name: string;
    amount: number;
    currency?: string;
  }): Promise<ErpJournalEntry> => {
    const res = await api.post<{ success: boolean; data: ErpJournalEntry }>('/erp-sync/post-journal', payload);
    return res.data.data;
  },
};
