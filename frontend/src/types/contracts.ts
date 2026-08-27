export type ContractStatus =
  | 'DRAFT'
  | 'INTERNAL_REVIEW'
  | 'CUSTOMER_REVIEW'
  | 'PENDING_SIGNATURE'
  | 'EXECUTED'
  | 'ACTIVE'
  | 'EXPIRED'
  | 'TERMINATED'
  | 'RENEWED';

export type ContractType =
  | 'MASTER_SERVICES_AGREEMENT'
  | 'STATEMENT_OF_WORK'
  | 'NON_DISCLOSURE_AGREEMENT'
  | 'SERVICE_LEVEL_AGREEMENT'
  | 'ORDER_FORM'
  | 'DATA_PROCESSING_AGREEMENT';

export type SignatureStatus = 'NOT_SENT' | 'DELIVERED' | 'VIEWED' | 'SIGNED' | 'DECLINED';

export interface Signer {
  name: string;
  email: string;
  role: string;
  status: SignatureStatus;
  signed_at?: string;
  ip_address?: string;
}

export interface ContractClause {
  id: string;
  category: string;
  title: string;
  content: string;
  is_standard: boolean;
}

export interface Contract {
  id: string;
  organization_id: string;
  customer_id: string;
  opportunity_id?: string;
  quote_id?: string;
  contract_number: string;
  title: string;
  contract_type: ContractType;
  status: ContractStatus;
  total_value: number;
  annual_recurring_value: number;
  currency: string;
  start_date?: string;
  end_date?: string;
  auto_renew: boolean;
  renewal_notice_days: number;
  clauses: ContractClause[];
  terms_and_conditions?: string;
  signers: Signer[];
  signature_audit_trail: Array<{
    event: string;
    signer_email?: string;
    ip_address?: string;
    timestamp: string;
    compliance?: string;
  }>;
  executed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ContractCreate {
  customer_id: string;
  opportunity_id?: string;
  quote_id?: string;
  title: string;
  contract_type?: ContractType;
  total_value?: number;
  annual_recurring_value?: number;
  currency?: string;
  start_date?: string;
  end_date?: string;
  auto_renew?: boolean;
  renewal_notice_days?: number;
  clauses?: any[];
  terms_and_conditions?: string;
  signers?: Signer[];
}

export interface CurrencyRate {
  code: string;
  name: string;
  symbol: string;
  rate_to_usd: number;
  is_active: boolean;
}
