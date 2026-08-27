import { api } from './apiClient';

export interface KnowledgeArticle {
  id: string;
  organization_id: string;
  slug: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  status: 'DRAFT' | 'PUBLISHED' | 'INTERNAL_ONLY' | 'ARCHIVED';
  view_count: number;
  helpful_yes: number;
  helpful_no: number;
  author_id?: string;
  created_at: string;
  updated_at: string;
}

export const knowledgeService = {
  listArticles: async (category?: string, search?: string): Promise<KnowledgeArticle[]> => {
    const res = await api.get<{ success: boolean; data: KnowledgeArticle[] }>('/knowledge/articles', {
      params: { category, search },
    });
    return res.data.data;
  },

  getArticle: async (id: string): Promise<KnowledgeArticle> => {
    const res = await api.get<{ success: boolean; data: KnowledgeArticle }>(`/knowledge/articles/${id}`);
    return res.data.data;
  },

  createArticle: async (payload: Partial<KnowledgeArticle>): Promise<KnowledgeArticle> => {
    const res = await api.post<{ success: boolean; data: KnowledgeArticle }>('/knowledge/articles', payload);
    return res.data.data;
  },

  recordFeedback: async (id: string, isHelpful: boolean): Promise<KnowledgeArticle> => {
    const res = await api.post<{ success: boolean; data: KnowledgeArticle }>(
      `/knowledge/articles/${id}/feedback`,
      { is_helpful: isHelpful }
    );
    return res.data.data;
  },

  deleteArticle: async (id: string): Promise<void> => {
    await api.delete(`/knowledge/articles/${id}`);
  },
};
