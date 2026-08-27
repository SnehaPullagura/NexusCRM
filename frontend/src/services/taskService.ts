import { api } from './apiClient';
import { PaginatedResponse, PaginationParams } from '../types/api';
import { Task, TaskCreatePayload, TaskStats, TaskStatus } from '../types/tasks';

export const taskService = {
  listTasks: async (
    params?: PaginationParams & {
      status?: TaskStatus;
      priority?: string;
      task_type?: string;
      is_overdue_only?: boolean;
      customer_id?: string;
      opportunity_id?: string;
    }
  ): Promise<PaginatedResponse<Task>> => {
    return await api.getPaginated<Task>('/tasks', params);
  },

  getTaskStats: async (): Promise<TaskStats> => {
    const res = await api.get<TaskStats>('/tasks/stats');
    return res.data;
  },

  getTask: async (id: string): Promise<Task> => {
    const res = await api.get<Task>(`/tasks/${id}`);
    return res.data;
  },

  createTask: async (payload: TaskCreatePayload): Promise<Task> => {
    const res = await api.post<Task>('/tasks', payload);
    return res.data;
  },

  updateTaskStatus: async (
    id: string,
    status: TaskStatus,
    completionNotes?: string
  ): Promise<Task> => {
    const res = await api.patch<Task>(`/tasks/${id}/status`, {
      status,
      completion_notes: completionNotes,
    });
    return res.data;
  },

  deleteTask: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};
