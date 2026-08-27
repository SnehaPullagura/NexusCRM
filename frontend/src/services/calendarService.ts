import { api } from './apiClient';
import { CalendarEvent, ScheduleMeetingPayload } from '../types/calendar';

export const calendarService = {
  getEvents: async (startDate?: string, endDate?: string): Promise<CalendarEvent[]> => {
    const params: any = {};
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    const res = await api.get<CalendarEvent[]>('/calendar/events', params);
    return res.data;
  },

  scheduleMeeting: async (payload: ScheduleMeetingPayload): Promise<any> => {
    const res = await api.post<any>('/calendar/schedule', payload);
    return res.data;
  },
};
