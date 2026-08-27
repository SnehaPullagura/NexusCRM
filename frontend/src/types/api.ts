export interface PaginationParams {
  page?: number;
  page_size?: number;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface PaginationMeta {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface APIResponse<T> {
  success: boolean;
  data: T;
  meta?: Record<string, any>;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
  timestamp: string;
}

export interface APIErrorDetail {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export interface APIErrorResponse {
  success: false;
  error: APIErrorDetail;
  timestamp: string;
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'error';
  app_name: string;
  version: string;
  environment: string;
  uptime_seconds: number;
  timestamp: string;
}

export interface DBHealthStatus {
  database_connected: boolean;
  database_url_scheme: string;
  status: 'healthy' | 'degraded';
}

export interface SystemMetrics {
  platform: string;
  python_version: string;
  system: string;
  architecture: string;
  pid: number;
  cors_origins_count: number;
}

export interface ModuleInfo {
  status: string;
  name: string;
}

export interface ModulesHealthStatus {
  total_modules: number;
  modules: Record<string, ModuleInfo>;
}
