import { api } from './apiClient';
import {
  AuthTokens,
  ChangePasswordPayload,
  LoginCredentials,
  RegisterCredentials,
  User,
  UserUpdatePayload,
} from '../types/auth';

export const authService = {
  register: async (credentials: RegisterCredentials): Promise<AuthTokens> => {
    const res = await api.post<AuthTokens>('/auth/register', credentials);
    return res.data;
  },

  login: async (credentials: LoginCredentials): Promise<AuthTokens> => {
    const res = await api.post<AuthTokens>('/auth/login', credentials);
    return res.data;
  },

  refreshToken: async (refreshToken: string): Promise<AuthTokens> => {
    const res = await api.post<AuthTokens>('/auth/refresh', { refresh_token: refreshToken });
    return res.data;
  },

  logout: async (refreshToken: string): Promise<void> => {
    await api.post('/auth/logout', { refresh_token: refreshToken });
  },

  getProfile: async (): Promise<User> => {
    const res = await api.get<User>('/auth/me');
    return res.data;
  },

  updateProfile: async (payload: UserUpdatePayload): Promise<User> => {
    const res = await api.put<User>('/auth/me', payload);
    return res.data;
  },

  changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
    await api.post('/auth/change-password', payload);
  },
};
