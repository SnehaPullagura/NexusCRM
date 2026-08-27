import { User } from './auth';

export interface Permission {
  id: string;
  name: string;
  description?: string | null;
  module: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string | null;
  is_system: boolean;
  permissions: Permission[];
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url?: string | null;
  currency: string;
  timezone: string;
  is_active: boolean;
  created_at: string;
}

export interface OrganizationDetail extends Organization {
  members_count: number;
  current_user_role?: string | null;
  current_user_permissions: string[];
}

export interface OrganizationMember {
  id: string;
  organization_id: string;
  user_id: string;
  role_id: string;
  is_active: boolean;
  joined_at: string;
  role: Role;
  user: User;
}

export interface OrganizationInvitation {
  id: string;
  organization_id: string;
  email: string;
  role_id: string;
  status: 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'CANCELLED';
  invitation_token: string;
  expires_at: string;
  created_at: string;
  role?: Role;
}

export interface OrganizationCreatePayload {
  name: string;
  slug?: string;
  currency?: string;
  timezone?: string;
  logo_url?: string;
}

export interface OrganizationUpdatePayload {
  name?: string;
  currency?: string;
  timezone?: string;
  logo_url?: string;
}

export interface InvitationCreatePayload {
  email: string;
  role_id: string;
}
