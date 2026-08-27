import { api } from './apiClient';

export interface Ticket {
  id: string;
  organization_id: string;
  customer_id: string;
  contact_id?: string;
  ticket_number: string;
  subject: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' | 'CRITICAL';
  status: 'NEW' | 'OPEN' | 'PENDING_CUSTOMER' | 'IN_INVESTIGATION' | 'RESOLVED' | 'CLOSED';
  assigned_user_id?: string;
  category: string;
  sla_status: 'WITHIN_SLA' | 'NEARING_BREACH' | 'BREACHED';
  first_response_due_at?: string;
  first_response_at?: string;
  resolution_due_at?: string;
  resolved_at?: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface TicketComment {
  id: string;
  ticket_id: string;
  author_id: string;
  author_name: string;
  body: string;
  is_internal: boolean;
  created_at: string;
}

export interface HelpdeskMetrics {
  total_tickets: number;
  open_tickets: number;
  critical_tickets: number;
  breached_tickets: number;
  average_resolution_hours: number;
  sla_compliance_percentage: number;
  csat_score: number;
}

export const helpdeskService = {
  getMetrics: async (): Promise<HelpdeskMetrics> => {
    const res = await api.get<{ success: boolean; data: HelpdeskMetrics }>('/helpdesk/metrics');
    return res.data.data;
  },

  listTickets: async (customerId?: string, status?: string): Promise<Ticket[]> => {
    const res = await api.get<{ success: boolean; data: Ticket[] }>('/helpdesk/tickets', {
      params: { customer_id: customerId, status },
    });
    return res.data.data;
  },

  getTicket: async (id: string): Promise<Ticket> => {
    const res = await api.get<{ success: boolean; data: Ticket }>(`/helpdesk/tickets/${id}`);
    return res.data.data;
  },

  createTicket: async (payload: {
    customer_id: string;
    subject: string;
    description: string;
    priority?: string;
    category?: string;
  }): Promise<Ticket> => {
    const res = await api.post<{ success: boolean; data: Ticket }>('/helpdesk/tickets', payload);
    return res.data.data;
  },

  updateTicket: async (id: string, payload: Partial<Ticket>): Promise<Ticket> => {
    const res = await api.put<{ success: boolean; data: Ticket }>(`/helpdesk/tickets/${id}`, payload);
    return res.data.data;
  },

  addComment: async (
    ticketId: string,
    payload: { author_name: string; body: string; is_internal?: boolean }
  ): Promise<TicketComment> => {
    const res = await api.post<{ success: boolean; data: TicketComment }>(
      `/helpdesk/tickets/${ticketId}/comments`,
      payload
    );
    return res.data.data;
  },

  listComments: async (ticketId: string): Promise<TicketComment[]> => {
    const res = await api.get<{ success: boolean; data: TicketComment[] }>(
      `/helpdesk/tickets/${ticketId}/comments`
    );
    return res.data.data;
  },
};
