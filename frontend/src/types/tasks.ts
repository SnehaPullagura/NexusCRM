import { Customer } from './crm';
import { User } from './auth';

export type TaskType = 'CALL' | 'EMAIL' | 'MEETING' | 'FOLLOW_UP' | 'REVIEW' | 'DEMO' | 'OTHER';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface Task {
  id: string;
  organization_id: string;
  title: string;
  description?: string;
  task_type: TaskType;
  priority: TaskPriority;
  status: TaskStatus;
  due_date?: string;
  reminder_at?: string;
  completed_at?: string;
  is_overdue: boolean;
  assigned_to_id?: string;
  customer_id?: string;
  contact_id?: string;
  opportunity_id?: string;
  lead_id?: string;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  assigned_to?: User;
}

export interface TaskCreatePayload {
  title: string;
  description?: string;
  task_type?: TaskType;
  priority?: TaskPriority;
  due_date?: string;
  reminder_at?: string;
  assigned_to_id?: string;
  customer_id?: string;
  contact_id?: string;
  opportunity_id?: string;
  lead_id?: string;
}

export interface TaskStats {
  total_tasks: number;
  pending_tasks: number;
  overdue_tasks: number;
  completed_tasks: number;
  high_priority_tasks: number;
}
