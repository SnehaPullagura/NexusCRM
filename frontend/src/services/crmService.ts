import { api } from './apiClient';
import {
  Activity,
  ActivityCreatePayload,
  Contact,
  ContactCreatePayload,
  ContactDetail,
  ContactUpdatePayload,
  Customer,
  CustomerCreatePayload,
  CustomerDetail,
  CustomerStats,
  CustomerUpdatePayload,
} from '../types/crm';
import { PaginatedResponse, PaginationParams } from '../types/api';

export const crmService = {
  // Customer APIs
  listCustomers: async (
    params?: PaginationParams & { tier?: string; status?: string; industry?: string }
  ): Promise<PaginatedResponse<Customer>> => {
    return await api.getPaginated<Customer>('/customers', params);
  },

  getCustomer: async (id: string): Promise<CustomerDetail> => {
    const res = await api.get<CustomerDetail>(`/customers/${id}`);
    return res.data;
  },

  getCustomerStats: async (): Promise<CustomerStats> => {
    const res = await api.get<CustomerStats>('/customers/stats');
    return res.data;
  },

  createCustomer: async (payload: CustomerCreatePayload): Promise<Customer> => {
    const res = await api.post<Customer>('/customers', payload);
    return res.data;
  },

  updateCustomer: async (id: string, payload: CustomerUpdatePayload): Promise<Customer> => {
    const res = await api.put<Customer>(`/customers/${id}`, payload);
    return res.data;
  },

  deleteCustomer: async (id: string): Promise<void> => {
    await api.delete(`/customers/${id}`);
  },

  // Contact APIs
  listContacts: async (
    params?: PaginationParams & { customer_id?: string; is_primary?: boolean; is_decision_maker?: boolean }
  ): Promise<PaginatedResponse<Contact>> => {
    return await api.getPaginated<Contact>('/contacts', params);
  },

  getContactsByCustomer: async (customerId: string): Promise<Contact[]> => {
    const res = await api.get<Contact[]>(`/contacts/by-customer/${customerId}`);
    return res.data;
  },

  getContact: async (id: string): Promise<ContactDetail> => {
    const res = await api.get<ContactDetail>(`/contacts/${id}`);
    return res.data;
  },

  createContact: async (payload: ContactCreatePayload): Promise<Contact> => {
    const res = await api.post<Contact>('/contacts', payload);
    return res.data;
  },

  updateContact: async (id: string, payload: ContactUpdatePayload): Promise<Contact> => {
    const res = await api.put<Contact>(`/contacts/${id}`, payload);
    return res.data;
  },

  deleteContact: async (id: string): Promise<void> => {
    await api.delete(`/contacts/${id}`);
  },

  // Activity APIs
  listActivities: async (
    params?: PaginationParams & { activity_type?: string; customer_id?: string; contact_id?: string }
  ): Promise<PaginatedResponse<Activity>> => {
    return await api.getPaginated<Activity>('/activities', params);
  },

  getCustomerTimeline: async (customerId: string, limit: number = 50): Promise<Activity[]> => {
    const res = await api.get<Activity[]>(`/activities/customer/${customerId}`, { limit });
    return res.data;
  },

  logActivity: async (payload: ActivityCreatePayload): Promise<Activity> => {
    const res = await api.post<Activity>('/activities', payload);
    return res.data;
  },
};
