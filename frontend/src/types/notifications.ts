export type NotificationType =
  | 'TASK_DUE'
  | 'DEAL_STAGE_CHANGED'
  | 'QUOTE_ACCEPTED'
  | 'PAYMENT_RECEIVED'
  | 'SYSTEM_ALERT'
  | 'SLA_WARNING';

export interface Notification {
  id: string;
  organization_id: string;
  user_id: string;
  title: string;
  message: string;
  notification_type: NotificationType;
  entity_type?: string;
  entity_id?: string;
  is_read: boolean;
  read_at?: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationStats {
  unread_count: number;
  total_count: number;
}
