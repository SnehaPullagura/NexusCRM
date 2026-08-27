import { api } from './apiClient';
import { Notification, NotificationStats } from '../types/notifications';

export const notificationService = {
  listNotifications: async (isRead?: boolean, limit: number = 50): Promise<Notification[]> => {
    const params: any = { limit };
    if (isRead !== undefined) params.is_read = isRead;
    const res = await api.get<Notification[]>('/notifications', params);
    return res.data;
  },

  getStats: async (): Promise<NotificationStats> => {
    const res = await api.get<NotificationStats>('/notifications/stats');
    return res.data;
  },

  markAsRead: async (notificationId: string): Promise<Notification> => {
    const res = await api.patch<Notification>(`/notifications/${notificationId}/read`, {});
    return res.data;
  },

  markAllAsRead: async (): Promise<{ marked_read_count: number }> => {
    const res = await api.post<{ marked_read_count: number }>('/notifications/mark-all-read', {});
    return res.data;
  },

  generateSlaAlerts: async (): Promise<{ alerts_generated: number }> => {
    const res = await api.post<{ alerts_generated: number }>(
      '/notifications/generate-sla-alerts',
      {}
    );
    return res.data;
  },
};
