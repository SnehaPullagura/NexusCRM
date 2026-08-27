import { ActivityType } from './crm';

export type CalendarEventType =
  | 'MEETING'
  | 'CALL'
  | 'TASK_DUE'
  | 'DEAL_FOLLOWUP'
  | 'QUOTE_EXPIRY'
  | 'INVOICE_DUE';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  event_type: CalendarEventType;
  start_time: string;
  end_time?: string;
  is_all_day: boolean;
  customer_id?: string;
  customer_name?: string;
  entity_id?: string;
  entity_type?: string;
  status?: string;
  color: string;
  metadata?: Record<string, any>;
}

export interface ScheduleMeetingPayload {
  title: string;
  activity_type: ActivityType;
  start_time: string;
  duration_minutes: number;
  customer_id?: string;
  contact_id?: string;
  description?: string;
  meeting_link?: string;
}
