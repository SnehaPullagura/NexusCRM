import { api } from './apiClient';
import {
  Contract,
  ContractClause,
  ContractCreate,
  CurrencyRate,
} from '../types/contracts';

export const contractService = {
  getClauses: async (): Promise<ContractClause[]> => {
    const res = await api.get<{ success: boolean; data: ContractClause[] }>('/contracts/clauses');
    return res.data.data;
  },

  getCurrencies: async (): Promise<CurrencyRate[]> => {
    const res = await api.get<{ success: boolean; data: CurrencyRate[] }>('/contracts/currencies');
    return res.data.data;
  },

  listContracts: async (customerId?: string, status?: string): Promise<Contract[]> => {
    const res = await api.get<{ success: boolean; data: Contract[] }>('/contracts', {
      params: {
        customer_id: customerId || undefined,
        status: status || undefined,
      },
    });
    return res.data.data;
  },

  getContract: async (id: string): Promise<Contract> => {
    const res = await api.get<{ success: boolean; data: Contract }>(`/contracts/${id}`);
    return res.data.data;
  },

  createContract: async (payload: ContractCreate): Promise<Contract> => {
    const res = await api.post<{ success: boolean; data: Contract }>('/contracts', payload);
    return res.data.data;
  },

  updateContract: async (id: string, payload: Partial<ContractCreate>): Promise<Contract> => {
    const res = await api.put<{ success: boolean; data: Contract }>(`/contracts/${id}`, payload);
    return res.data.data;
  },

  deleteContract: async (id: string): Promise<void> => {
    await api.delete(`/contracts/${id}`);
  },

  signContract: async (id: string, signerEmail: string, signatureBase64?: string): Promise<Contract> => {
    const res = await api.post<{ success: boolean; data: Contract }>(`/contracts/${id}/sign`, {
      signer_email: signerEmail,
      signature_base64: signatureBase64,
    });
    return res.data.data;
  },
};
