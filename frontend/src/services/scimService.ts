import { api } from './apiClient';

export interface ScimUser {
  id: string;
  userName: string;
  name: {
    givenName: string;
    familyName: string;
  };
  emails: Array<{
    value: string;
    primary: boolean;
  }>;
  active: boolean;
  groups: string[];
}

export interface ScimListResponse {
  totalResults: number;
  itemsPerPage: number;
  startIndex: number;
  Resources: ScimUser[];
}

export const scimService = {
  listUsers: async (): Promise<ScimListResponse> => {
    const res = await api.get<ScimListResponse>('/scim/v2/Users');
    return res.data;
  },

  createUser: async (payload: {
    userName: string;
    name: { givenName: string; familyName: string };
    emails: Array<{ value: string; primary?: boolean }>;
    active?: boolean;
  }): Promise<ScimUser> => {
    const res = await api.post<ScimUser>('/scim/v2/Users', payload);
    return res.data;
  },
};
