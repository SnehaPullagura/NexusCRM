import { crmService } from './crmService';
import { Customer } from '../types/crm';

export interface CustomerListResponse {
  items: Customer[];
  data: Customer[];
  total: number;
}

export const customerService = {
  getCustomers: async (params?: any): Promise<CustomerListResponse> => {
    const res = await crmService.listCustomers(params);
    const list = res.data || [];
    return {
      items: list,
      data: list,
      total: list.length,
    };
  },
  listCustomers: crmService.listCustomers,
  getCustomer: crmService.getCustomer,
  getCustomerStats: crmService.getCustomerStats,
  createCustomer: crmService.createCustomer,
  updateCustomer: crmService.updateCustomer,
};
