import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { APIErrorResponse, APIResponse, PaginatedResponse } from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request Interceptor: Inject JWT and Active Tenant ID
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('nexuscrm_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const orgId = localStorage.getItem('nexuscrm_org_id') || '00000000-0000-0000-0000-000000000001';
    if (orgId) {
      config.headers['X-Organization-Id'] = orgId;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Format Error Messages
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<APIErrorResponse>) => {
    if (error.response?.data?.error) {
      const { code, message } = error.response.data.error;
      console.warn(`[API Error] ${code}: ${message}`);
    }
    return Promise.reject(error);
  }
);

// Convenience HTTP helper methods
export const api = {
  get: async <T>(url: string, params?: any): Promise<APIResponse<T>> => {
    const res = await apiClient.get<APIResponse<T>>(url, { params });
    return res.data;
  },
  getPaginated: async <T>(url: string, params?: any): Promise<PaginatedResponse<T>> => {
    const res = await apiClient.get<PaginatedResponse<T>>(url, { params });
    return res.data;
  },
  post: async <T>(url: string, data?: any): Promise<APIResponse<T>> => {
    const res = await apiClient.post<APIResponse<T>>(url, data);
    return res.data;
  },
  put: async <T>(url: string, data?: any): Promise<APIResponse<T>> => {
    const res = await apiClient.put<APIResponse<T>>(url, data);
    return res.data;
  },
  patch: async <T>(url: string, data?: any): Promise<APIResponse<T>> => {
    const res = await apiClient.patch<APIResponse<T>>(url, data);
    return res.data;
  },
  delete: async <T>(url: string): Promise<APIResponse<T>> => {
    const res = await apiClient.delete<APIResponse<T>>(url);
    return res.data;
  },
};
