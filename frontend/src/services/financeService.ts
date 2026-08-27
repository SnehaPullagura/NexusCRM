import { api } from './apiClient';
import { PaginatedResponse, PaginationParams } from '../types/api';
import {
  Invoice,
  InvoicePaymentPayload,
  InvoiceStats,
  InvoiceStatus,
  Product,
  Quote,
  QuoteCreatePayload,
  QuoteStats,
  QuoteStatus,
} from '../types/finance';

export const financeService = {
  // Products
  listProducts: async (params?: PaginationParams & { category?: string }): Promise<PaginatedResponse<Product>> => {
    return await api.getPaginated<Product>('/products', params);
  },

  getProduct: async (id: string): Promise<Product> => {
    const res = await api.get<Product>(`/products/${id}`);
    return res.data;
  },

  // Quotes
  listQuotes: async (
    params?: PaginationParams & {
      status?: QuoteStatus;
      customer_id?: string;
      opportunity_id?: string;
    }
  ): Promise<PaginatedResponse<Quote>> => {
    return await api.getPaginated<Quote>('/quotes', params);
  },

  getQuoteStats: async (): Promise<QuoteStats> => {
    const res = await api.get<QuoteStats>('/quotes/stats');
    return res.data;
  },

  getQuote: async (id: string): Promise<Quote> => {
    const res = await api.get<Quote>(`/quotes/${id}`);
    return res.data;
  },

  createQuote: async (payload: QuoteCreatePayload): Promise<Quote> => {
    const res = await api.post<Quote>('/quotes', payload);
    return res.data;
  },

  updateQuoteStatus: async (id: string, status: QuoteStatus): Promise<Quote> => {
    const res = await api.patch<Quote>(`/quotes/${id}/status`, { status });
    return res.data;
  },

  deleteQuote: async (id: string): Promise<void> => {
    await api.delete(`/quotes/${id}`);
  },

  // Invoices
  listInvoices: async (
    params?: PaginationParams & {
      status?: InvoiceStatus;
      customer_id?: string;
      is_overdue_only?: boolean;
    }
  ): Promise<PaginatedResponse<Invoice>> => {
    return await api.getPaginated<Invoice>('/invoices', params);
  },

  getInvoiceStats: async (): Promise<InvoiceStats> => {
    const res = await api.get<InvoiceStats>('/invoices/stats');
    return res.data;
  },

  getInvoice: async (id: string): Promise<Invoice> => {
    const res = await api.get<Invoice>(`/invoices/${id}`);
    return res.data;
  },

  createInvoiceFromQuote: async (quoteId: string): Promise<Invoice> => {
    const res = await api.post<Invoice>(`/invoices/from-quote/${quoteId}`, {});
    return res.data;
  },

  recordPayment: async (invoiceId: string, payload: InvoicePaymentPayload): Promise<Invoice> => {
    const res = await api.post<Invoice>(`/invoices/${invoiceId}/payments`, payload);
    return res.data;
  },

  deleteInvoice: async (id: string): Promise<void> => {
    await api.delete(`/invoices/${id}`);
  },
};
