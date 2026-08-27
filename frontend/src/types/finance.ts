import { Customer } from './crm';
import { Opportunity } from './pipeline';

export type BillingType = 'ONE_TIME' | 'RECURRING_MONTHLY' | 'RECURRING_ANNUAL' | 'USAGE_BASED';

export interface Product {
  id: string;
  organization_id: string;
  name: string;
  sku: string;
  description?: string;
  unit_price: number;
  billing_type: BillingType;
  currency: string;
  category: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type QuoteStatus = 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';

export interface QuoteItem {
  id?: string;
  quote_id?: string;
  product_id?: string;
  description: string;
  quantity: number;
  unit_price: number;
  discount_percentage: number;
  total_price: number;
}

export interface Quote {
  id: string;
  organization_id: string;
  quote_number: string;
  title: string;
  customer_id: string;
  opportunity_id?: string;
  status: QuoteStatus;
  subtotal: number;
  discount_percentage: number;
  discount_amount: number;
  tax_percentage: number;
  tax_amount: number;
  total_amount: number;
  valid_until?: string;
  terms_and_conditions?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  opportunity?: Opportunity;
  items: QuoteItem[];
}

export interface QuoteCreatePayload {
  title: string;
  customer_id: string;
  opportunity_id?: string;
  discount_percentage?: number;
  tax_percentage?: number;
  valid_until?: string;
  terms_and_conditions?: string;
  notes?: string;
  items: {
    product_id?: string;
    description: string;
    quantity: number;
    unit_price: number;
    discount_percentage?: number;
  }[];
}

export interface QuoteStats {
  total_quotes: number;
  draft_quotes: number;
  sent_quotes: number;
  accepted_quotes: number;
  accepted_revenue: number;
}

export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'PARTIALLY_PAID' | 'OVERDUE' | 'VOIDED';

export interface InvoiceItem {
  id?: string;
  invoice_id?: string;
  product_id?: string;
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Invoice {
  id: string;
  organization_id: string;
  invoice_number: string;
  customer_id: string;
  quote_id?: string;
  opportunity_id?: string;
  status: InvoiceStatus;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  amount_paid: number;
  amount_due: number;
  issue_date: string;
  due_date?: string;
  paid_at?: string;
  is_overdue: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  quote?: Quote;
  items: InvoiceItem[];
}

export interface InvoicePaymentPayload {
  amount: number;
  payment_reference?: string;
  payment_date?: string;
  notes?: string;
}

export interface InvoiceStats {
  total_invoices: number;
  total_invoiced_amount: number;
  total_collected_amount: number;
  total_outstanding_amount: number;
  overdue_amount: number;
  paid_invoices_count: number;
  overdue_invoices_count: number;
}
