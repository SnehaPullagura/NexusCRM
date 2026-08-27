import { api } from './apiClient';

export interface DocumentTemplate {
  id: string;
  organization_id: string;
  name: string;
  document_type: string;
  description?: string;
  html_template: string;
  supported_merge_tags: string[];
  is_default: boolean;
  created_at: string;
}

export interface GeneratedDocument {
  id: string;
  organization_id: string;
  template_id: string;
  title: string;
  document_type: string;
  status: string;
  rendered_html: string;
  merge_data: Record<string, any>;
  file_size_bytes: number;
  checksum_sha256?: string;
  created_at: string;
}

export const documentService = {
  listTemplates: async (): Promise<DocumentTemplate[]> => {
    const res = await api.get<{ success: boolean; data: DocumentTemplate[] }>('/documents/templates');
    return res.data.data;
  },

  createTemplate: async (payload: Partial<DocumentTemplate>): Promise<DocumentTemplate> => {
    const res = await api.post<{ success: boolean; data: DocumentTemplate }>('/documents/templates', payload);
    return res.data.data;
  },

  deleteTemplate: async (id: string): Promise<void> => {
    await api.delete(`/documents/templates/${id}`);
  },

  generateDocument: async (payload: {
    template_id: string;
    title: string;
    merge_data: Record<string, any>;
  }): Promise<GeneratedDocument> => {
    const res = await api.post<{ success: boolean; data: GeneratedDocument }>('/documents/generate', payload);
    return res.data.data;
  },

  listGeneratedDocuments: async (): Promise<GeneratedDocument[]> => {
    const res = await api.get<{ success: boolean; data: GeneratedDocument[] }>('/documents/generated');
    return res.data.data;
  },

  getDocument: async (id: string): Promise<GeneratedDocument> => {
    const res = await api.get<{ success: boolean; data: GeneratedDocument }>(`/documents/generated/${id}`);
    return res.data.data;
  },
};
