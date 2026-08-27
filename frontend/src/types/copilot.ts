export type CopilotRole = 'USER' | 'ASSISTANT' | 'SYSTEM';

export interface CopilotMessage {
  id: string;
  role: CopilotRole;
  content: string;
  timestamp: string;
  suggested_actions?: string[];
  referenced_entities?: Array<{ type: string; title: string; url: string }>;
}

export interface CopilotChatResponse {
  response: string;
  referenced_entities: Array<{ type: string; title: string; url: string }>;
  suggested_actions: string[];
  intent: string;
}

export interface SummarizeNoteRequest {
  raw_notes: string;
  customer_id?: string;
  deal_id?: string;
}

export interface SummarizedNoteResponse {
  executive_summary: string;
  key_decisions: string[];
  action_items: Array<{ task: string; owner: string; due_date: string }>;
  sentiment: string;
  suggested_follow_up_email: string;
}

export interface SmartComposeRequest {
  topic: string;
  recipient_name: string;
  company_name: string;
  context_notes?: string;
}

export interface SmartComposeResponse {
  subject: string;
  body: string;
}
