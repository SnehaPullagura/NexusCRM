import { Customer } from './crm';

export type CommunicationChannel = 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PHONE_CALL' | 'INTERNAL_NOTE';
export type CommunicationDirection = 'INBOUND' | 'OUTBOUND';
export type MessageStatus = 'QUEUED' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED' | 'RECEIVED';

export interface MessageTemplate {
  id: string;
  organization_id: string;
  name: string;
  channel: CommunicationChannel;
  subject?: string;
  body: string;
  category: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TemplatePreviewPayload {
  template_id?: string;
  raw_body?: string;
  raw_subject?: string;
  variables: Record<string, string>;
}

export interface TemplatePreviewResult {
  rendered_subject?: string;
  rendered_body: string;
  detected_variables: string[];
}

export interface CommunicationMessage {
  id: string;
  organization_id: string;
  channel: CommunicationChannel;
  direction: CommunicationDirection;
  sender: string;
  recipient: string;
  subject?: string;
  body: string;
  status: MessageStatus;
  thread_id?: string;
  sent_at: string;
  template_id?: string;
  customer_id?: string;
  contact_id?: string;
  opportunity_id?: string;
  lead_id?: string;
  created_at: string;
  customer?: Customer;
}

export interface MessageSendPayload {
  channel: CommunicationChannel;
  recipient: string;
  subject?: string;
  body: string;
  template_id?: string;
  customer_id?: string;
  contact_id?: string;
  opportunity_id?: string;
  lead_id?: string;
}

export interface CommunicationStats {
  total_messages: number;
  email_count: number;
  sms_count: number;
  whatsapp_count: number;
  call_count: number;
  inbound_count: number;
  outbound_count: number;
}
