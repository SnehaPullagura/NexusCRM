import { api } from './apiClient';
import {
  InvitationCreatePayload,
  Organization,
  OrganizationCreatePayload,
  OrganizationDetail,
  OrganizationInvitation,
  OrganizationMember,
  OrganizationUpdatePayload,
  Role,
} from '../types/organization';

export const organizationService = {
  listMyOrganizations: async (): Promise<Organization[]> => {
    const res = await api.get<Organization[]>('/organizations');
    return res.data;
  },

  createOrganization: async (payload: OrganizationCreatePayload): Promise<OrganizationDetail> => {
    const res = await api.post<OrganizationDetail>('/organizations', payload);
    return res.data;
  },

  getOrganization: async (orgId: string): Promise<OrganizationDetail> => {
    const res = await api.get<OrganizationDetail>(`/organizations/${orgId}`);
    return res.data;
  },

  updateOrganization: async (orgId: string, payload: OrganizationUpdatePayload): Promise<Organization> => {
    const res = await api.put<Organization>(`/organizations/${orgId}`, payload);
    return res.data;
  },

  listMembers: async (orgId: string): Promise<OrganizationMember[]> => {
    const res = await api.get<OrganizationMember[]>(`/organizations/${orgId}/members`);
    return res.data;
  },

  inviteMember: async (orgId: string, payload: InvitationCreatePayload): Promise<OrganizationInvitation> => {
    const res = await api.post<OrganizationInvitation>(`/organizations/${orgId}/invitations`, payload);
    return res.data;
  },

  listInvitations: async (orgId: string): Promise<OrganizationInvitation[]> => {
    const res = await api.get<OrganizationInvitation[]>(`/organizations/${orgId}/invitations`);
    return res.data;
  },

  acceptInvitation: async (token: string): Promise<OrganizationMember> => {
    const res = await api.post<OrganizationMember>('/organizations/invitations/accept', {
      invitation_token: token,
    });
    return res.data;
  },

  updateMemberRole: async (orgId: string, memberId: string, roleId: string): Promise<OrganizationMember> => {
    const res = await api.put<OrganizationMember>(`/organizations/${orgId}/members/${memberId}/role`, {
      role_id: roleId,
    });
    return res.data;
  },

  removeMember: async (orgId: string, memberId: string): Promise<void> => {
    await api.delete(`/organizations/${orgId}/members/${memberId}`);
  },

  listRoles: async (orgId: string): Promise<Role[]> => {
    const res = await api.get<Role[]>(`/organizations/${orgId}/roles`);
    return res.data;
  },
};
