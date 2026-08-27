import { api } from './apiClient';
import {
  CustomFieldDefinition,
  CustomFieldDefinitionCreate,
  EntityCustomFieldsResponse,
  SaveCustomFieldsRequest,
} from '../types/customFields';

export const customFieldService = {
  getDefinitions: async (entityType?: string): Promise<CustomFieldDefinition[]> => {
    const res = await api.get<CustomFieldDefinition[]>('/custom-fields/definitions', {
      params: entityType ? { entity_type: entityType } : undefined,
    });
    return res.data;
  },

  createDefinition: async (payload: CustomFieldDefinitionCreate): Promise<CustomFieldDefinition> => {
    const res = await api.post<CustomFieldDefinition>('/custom-fields/definitions', payload);
    return res.data;
  },

  updateDefinition: async (
    id: string,
    payload: Partial<CustomFieldDefinitionCreate>
  ): Promise<CustomFieldDefinition> => {
    const res = await api.put<CustomFieldDefinition>(`/custom-fields/definitions/${id}`, payload);
    return res.data;
  },

  deleteDefinition: async (id: string): Promise<{ deleted: boolean; id: string }> => {
    const res = await api.delete<{ deleted: boolean; id: string }>(`/custom-fields/definitions/${id}`);
    return res.data;
  },

  getEntityValues: async (
    entityType: string,
    entityId: string
  ): Promise<EntityCustomFieldsResponse> => {
    const res = await api.get<EntityCustomFieldsResponse>(`/custom-fields/values/${entityType}/${entityId}`);
    return res.data;
  },

  saveEntityValues: async (
    entityType: string,
    entityId: string,
    payload: SaveCustomFieldsRequest
  ): Promise<EntityCustomFieldsResponse> => {
    const res = await api.post<EntityCustomFieldsResponse>(
      `/custom-fields/values/${entityType}/${entityId}`,
      payload
    );
    return res.data;
  },
};
