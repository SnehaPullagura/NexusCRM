import { api } from './apiClient';

export interface WarRoom {
  id: string;
  organization_id: string;
  opportunity_id?: string;
  title: string;
  description?: string;
  status: 'ACTIVE' | 'CONCLUDED' | 'ARCHIVED';
  active_participants: string[];
  whiteboard_canvas_state: Record<string, any>;
  pinned_notes: Array<{
    id: string;
    author: string;
    content: string;
    color: string;
    created_at?: string;
  }>;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export const collaborationService = {
  listWarRooms: async (): Promise<WarRoom[]> => {
    const res = await api.get<{ success: boolean; data: WarRoom[] }>('/collaboration/war-rooms');
    return res.data.data;
  },

  createWarRoom: async (payload: { title: string; description?: string; opportunity_id?: string }): Promise<WarRoom> => {
    const res = await api.post<{ success: boolean; data: WarRoom }>('/collaboration/war-rooms', payload);
    return res.data.data;
  },

  addNote: async (
    roomId: string,
    payload: { author_name: string; content: string; color?: string }
  ): Promise<WarRoom> => {
    const res = await api.post<{ success: boolean; data: WarRoom }>(
      `/collaboration/war-rooms/${roomId}/notes`,
      payload
    );
    return res.data.data;
  },

  deleteWarRoom: async (id: string): Promise<void> => {
    await api.delete(`/collaboration/war-rooms/${id}`);
  },
};
