import { api } from './apiClient';

export interface WhiteLabelBranding {
  id: string;
  organization_id: string;
  company_display_name: string;
  custom_cname_domain?: string;
  ssl_status: 'PENDING_DNS' | 'PROVISIONING' | 'ISSUED_ACTIVE' | 'FAILED';
  primary_brand_color: string;
  accent_brand_color: string;
  logo_dark_url?: string;
  favicon_url?: string;
  custom_help_link?: string;
  email_footer_html?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const whiteLabelService = {
  getBranding: async (): Promise<WhiteLabelBranding> => {
    const res = await api.get<{ success: boolean; data: WhiteLabelBranding }>('/white-label/branding');
    return res.data.data;
  },

  updateBranding: async (payload: Partial<WhiteLabelBranding>): Promise<WhiteLabelBranding> => {
    const res = await api.put<{ success: boolean; data: WhiteLabelBranding }>('/white-label/branding', payload);
    return res.data.data;
  },
};
