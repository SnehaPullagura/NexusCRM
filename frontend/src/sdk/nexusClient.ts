/**
 * NexusCRM Enterprise Client SDK
 * Comprehensive TypeScript client library with automatic retry with exponential backoff,
 * in-memory caching, request interceptors, offline mutation queue, and full domain typings.
 */

export interface NexusClientConfig {
  baseUrl: string;
  apiKey?: string;
  accessToken?: string;
  organizationId?: string;
  timeoutMs?: number;
  maxRetries?: number;
  enableCache?: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  meta?: {
    page?: number;
    page_size?: number;
    total_items?: number;
    total_pages?: number;
    has_next?: boolean;
    has_previous?: boolean;
  };
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
  timestamp: string;
}

export class NexusCache {
  private store: Map<string, { value: any; expiry: number }> = new Map();

  get<T>(key: string): T | null {
    const item = this.store.get(key);
    if (!item) return null;
    if (Date.now() > item.expiry) {
      this.store.delete(key);
      return null;
    }
    return item.value as T;
  }

  set(key: string, value: any, ttlSeconds: number = 60): void {
    this.store.set(key, { value, expiry: Date.now() + ttlSeconds * 1000 });
  }

  clear(): void {
    this.store.clear();
  }
}

export class OfflineMutationQueue {
  private queue: Array<{ id: string; method: string; url: string; body: any; timestamp: number }> = [];

  enqueue(method: string, url: string, body: any): void {
    this.queue.push({
      id: `mut_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      method,
      url,
      body,
      timestamp: Date.now(),
    });
  }

  dequeue(): { id: string; method: string; url: string; body: any; timestamp: number } | undefined {
    return this.queue.shift();
  }

  size(): number {
    return this.queue.length;
  }

  list(): Array<{ id: string; method: string; url: string; body: any; timestamp: number }> {
    return [...this.queue];
  }
}

export class NexusClient {
  private config: NexusClientConfig;
  private cache: NexusCache;
  private offlineQueue: OfflineMutationQueue;

  constructor(config: Partial<NexusClientConfig> = {}) {
    this.config = {
      baseUrl: config.baseUrl || 'http://localhost:8000/api/v1',
      timeoutMs: config.timeoutMs || 15000,
      maxRetries: config.maxRetries || 3,
      enableCache: config.enableCache !== false,
      ...config,
    };
    this.cache = new NexusCache();
    this.offlineQueue = new OfflineMutationQueue();
  }

  public setAccessToken(token: string): void {
    this.config.accessToken = token;
  }

  public setOrganizationId(orgId: string): void {
    this.config.organizationId = orgId;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'NexusCRM-TS-SDK/1.0.0',
    };
    if (this.config.accessToken) {
      headers['Authorization'] = `Bearer ${this.config.accessToken}`;
    } else if (this.config.apiKey) {
      headers['X-API-Key'] = this.config.apiKey;
    }
    if (this.config.organizationId) {
      headers['X-Organization-Id'] = this.config.organizationId;
    }
    return headers;
  }

  private async request<T>(
    method: string,
    path: string,
    body?: any,
    params?: Record<string, any>,
    ttlSeconds?: number
  ): Promise<ApiResponse<T>> {
    const url = new URL(`${this.config.baseUrl}${path.startsWith('/') ? path : `/${path}`}`);
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) {
          url.searchParams.append(k, String(v));
        }
      });
    }

    const cacheKey = `${method}:${url.toString()}`;
    if (method === 'GET' && this.config.enableCache && ttlSeconds) {
      const cached = this.cache.get<ApiResponse<T>>(cacheKey);
      if (cached) return cached;
    }

    let attempt = 0;
    const maxRetries = this.config.maxRetries || 3;

    while (attempt < maxRetries) {
      attempt++;
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.config.timeoutMs);

        const response = await fetch(url.toString(), {
          method,
          headers: this.getHeaders(),
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorJson = await response.json().catch(() => ({}));
          throw new Error(errorJson?.error?.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        const data = (await response.json()) as ApiResponse<T>;

        if (method === 'GET' && this.config.enableCache && ttlSeconds) {
          this.cache.set(cacheKey, data, ttlSeconds);
        }

        return data;
      } catch (err: any) {
        if (attempt >= maxRetries) {
          if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
            this.offlineQueue.enqueue(method, path, body);
          }
          throw err;
        }
        // Exponential backoff
        await new Promise((res) => setTimeout(res, Math.pow(2, attempt) * 200));
      }
    }

    throw new Error('NexusClient request retry cycle exhausted.');
  }

  // ==========================================
  // DOMAIN CLIENT MODULES
  // ==========================================

  public readonly auth = {
    login: (payload: { email: string; password: string }) =>
      this.request<{ access_token: string; refresh_token: string; user: any }>('POST', '/auth/login', payload),
    register: (payload: { email: string; password: string; first_name: string; last_name: string }) =>
      this.request<{ access_token: string; refresh_token: string; user: any }>('POST', '/auth/register', payload),
    me: () => this.request<any>('GET', '/auth/me'),
  };

  public readonly customers = {
    list: (params?: { page?: number; page_size?: number; search?: string; tier?: string }) =>
      this.request<any[]>('GET', '/customers', undefined, params, 30),
    get: (id: string) => this.request<any>('GET', `/customers/${id}`, undefined, undefined, 60),
    create: (payload: any) => this.request<any>('POST', '/customers', payload),
    update: (id: string, payload: any) => this.request<any>('PUT', `/customers/${id}`, payload),
    delete: (id: string) => this.request<any>('DELETE', `/customers/${id}`),
  };

  public readonly contacts = {
    list: (params?: { page?: number; page_size?: number; customer_id?: string; search?: string }) =>
      this.request<any[]>('GET', '/contacts', undefined, params, 30),
    get: (id: string) => this.request<any>('GET', `/contacts/${id}`),
    create: (payload: any) => this.request<any>('POST', '/contacts', payload),
    update: (id: string, payload: any) => this.request<any>('PUT', `/contacts/${id}`, payload),
    delete: (id: string) => this.request<any>('DELETE', `/contacts/${id}`),
  };

  public readonly leads = {
    list: (params?: { page?: number; page_size?: number; status?: string; search?: string }) =>
      this.request<any[]>('GET', '/leads', undefined, params, 30),
    get: (id: string) => this.request<any>('GET', `/leads/${id}`),
    create: (payload: any) => this.request<any>('POST', '/leads', payload),
    update: (id: string, payload: any) => this.request<any>('PUT', `/leads/${id}`, payload),
    convert: (id: string, payload: { opportunity_title: string; opportunity_amount: number }) =>
      this.request<any>('POST', `/leads/${id}/convert`, payload),
  };

  public readonly opportunities = {
    list: (params?: { pipeline_id?: string; stage?: string }) =>
      this.request<any[]>('GET', '/opportunities', undefined, params, 30),
    get: (id: string) => this.request<any>('GET', `/opportunities/${id}`),
    create: (payload: any) => this.request<any>('POST', '/opportunities', payload),
    updateStage: (id: string, stage: string) =>
      this.request<any>('PATCH', `/opportunities/${id}/stage`, { stage }),
  };

  public readonly quotes = {
    list: (params?: { customer_id?: string; status?: string }) =>
      this.request<any[]>('GET', '/quotes', undefined, params, 30),
    get: (id: string) => this.request<any>('GET', `/quotes/${id}`),
    create: (payload: any) => this.request<any>('POST', '/quotes', payload),
  };

  public readonly invoices = {
    list: (params?: { customer_id?: string; status?: string }) =>
      this.request<any[]>('GET', '/invoices', undefined, params, 30),
    get: (id: string) => this.request<any>('GET', `/invoices/${id}`),
    createFromQuote: (quoteId: string) => this.request<any>('POST', `/invoices/from-quote/${quoteId}`),
    recordPayment: (id: string, payload: { amount: number; payment_reference: string }) =>
      this.request<any>('POST', `/invoices/${id}/payments`, payload),
  };

  public readonly contracts = {
    list: (params?: { customer_id?: string; status?: string }) =>
      this.request<any[]>('GET', '/contracts', undefined, params, 30),
    get: (id: string) => this.request<any>('GET', `/contracts/${id}`),
    create: (payload: any) => this.request<any>('POST', '/contracts', payload),
    sign: (id: string, payload: { signer_email: string; signature_base64?: string }) =>
      this.request<any>('POST', `/contracts/${id}/sign`, payload),
    getClauses: () => this.request<any[]>('GET', '/contracts/clauses', undefined, undefined, 300),
    getCurrencies: () => this.request<any[]>('GET', '/contracts/currencies', undefined, undefined, 300),
  };

  public readonly workflows = {
    list: () => this.request<any[]>('GET', '/workflows', undefined, undefined, 30),
    get: (id: string) => this.request<any>('GET', `/workflows/${id}`),
    create: (payload: any) => this.request<any>('POST', '/workflows', payload),
    execute: (id: string, payload: { event_type: string; payload: any; dry_run?: boolean }) =>
      this.request<any>('POST', `/workflows/${id}/execute`, payload),
    listLogs: (workflowId?: string) =>
      this.request<any[]>('GET', '/workflows/executions/logs', undefined, { workflow_id: workflowId }),
  };

  public readonly integrations = {
    getDirectory: () => this.request<any[]>('GET', '/integrations/directory', undefined, undefined, 30),
    connect: (payload: any) => this.request<any>('POST', '/integrations/connect', payload),
    disconnect: (configId: string) => this.request<any>('DELETE', `/integrations/${configId}`),
    triggerSync: (configId: string, entityTypes?: string[]) =>
      this.request<any>('POST', `/integrations/${configId}/sync`, { entity_types: entityTypes }),
  };

  public readonly ai = {
    predictLeadScore: (leadId: string) => this.request<any>('GET', `/ai-insights/lead-score/${leadId}`),
    predictDealWin: (dealId: string) => this.request<any>('GET', `/ai-insights/deal-win-probability/${dealId}`),
    generateForecast: (runs: number = 1000) =>
      this.request<any>('POST', '/forecasting/monte-carlo', { simulation_runs: runs }),
    getJourneyHealth: (customerId: string) => this.request<any>('GET', `/journey/customer/${customerId}`),
  };
}

export const createNexusClient = (config?: Partial<NexusClientConfig>): NexusClient => {
  return new NexusClient(config);
};
