import { api } from './apiClient';

export interface CustomerAsset {
  id: string;
  organization_id: string;
  customer_id: string;
  product_id: string;
  asset_name: string;
  serial_number: string;
  license_key: string;
  status: 'ACTIVE' | 'EXPIRED' | 'SUSPENDED' | 'PROVISIONING';
  license_tier: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE_PLATINUM' | 'CUSTOM_OEM';
  seat_count: number;
  provisioned_at: string;
  expires_at?: string;
  entitlements: Record<string, any>;
  usage_counters: Record<string, number>;
  created_at: string;
  updated_at: string;
}

export interface LicenseVerificationResult {
  is_valid: boolean;
  status: string;
  license_tier: string;
  seat_count: number;
  days_until_expiration?: number;
  entitlements: Record<string, any>;
}

export const assetService = {
  listAssets: async (customerId?: string): Promise<CustomerAsset[]> => {
    const res = await api.get<{ success: boolean; data: CustomerAsset[] }>('/assets', {
      params: { customer_id: customerId },
    });
    return res.data.data;
  },

  createAsset: async (payload: {
    customer_id: string;
    product_id: string;
    asset_name: string;
    license_tier?: string;
    seat_count?: number;
    entitlements?: Record<string, any>;
  }): Promise<CustomerAsset> => {
    const res = await api.post<{ success: boolean; data: CustomerAsset }>('/assets', payload);
    return res.data.data;
  },

  getAsset: async (id: string): Promise<CustomerAsset> => {
    const res = await api.get<{ success: boolean; data: CustomerAsset }>(`/assets/${id}`);
    return res.data.data;
  },

  verifyLicense: async (licenseKey: string): Promise<LicenseVerificationResult> => {
    const res = await api.get<{ success: boolean; data: LicenseVerificationResult }>(
      `/assets/verify-license/${licenseKey}`
    );
    return res.data.data;
  },
};
