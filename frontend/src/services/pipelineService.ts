import { api } from './apiClient';
import { PaginatedResponse, PaginationParams } from '../types/api';
import {
  KanbanBoard,
  Lead,
  LeadConvertPayload,
  LeadConvertResult,
  LeadCreatePayload,
  LeadStats,
  Opportunity,
  OpportunityCreatePayload,
  Pipeline,
  PipelineMetrics,
} from '../types/pipeline';

export const pipelineService = {
  // Lead APIs
  listLeads: async (
    params?: PaginationParams & { status?: string; source?: string; priority?: string }
  ): Promise<PaginatedResponse<Lead>> => {
    return await api.getPaginated<Lead>('/leads', params);
  },

  getLeadStats: async (): Promise<LeadStats> => {
    const res = await api.get<LeadStats>('/leads/stats');
    return res.data;
  },

  getLead: async (id: string): Promise<Lead> => {
    const res = await api.get<Lead>(`/leads/${id}`);
    return res.data;
  },

  createLead: async (payload: LeadCreatePayload): Promise<Lead> => {
    const res = await api.post<Lead>('/leads', payload);
    return res.data;
  },

  convertLead: async (id: string, payload: LeadConvertPayload): Promise<LeadConvertResult> => {
    const res = await api.post<LeadConvertResult>(`/leads/${id}/convert`, payload);
    return res.data;
  },

  deleteLead: async (id: string): Promise<void> => {
    await api.delete(`/leads/${id}`);
  },

  // Pipeline APIs
  listPipelines: async (): Promise<Pipeline[]> => {
    const res = await api.get<Pipeline[]>('/pipelines');
    return res.data;
  },

  getPipeline: async (id: string): Promise<Pipeline> => {
    const res = await api.get<Pipeline>(`/pipelines/${id}`);
    return res.data;
  },

  createPipeline: async (payload: Partial<Pipeline>): Promise<Pipeline> => {
    const res = await api.post<Pipeline>('/pipelines', payload);
    return res.data;
  },

  // Opportunity APIs
  listOpportunities: async (
    params?: PaginationParams & { pipeline_id?: string; stage_id?: string; status?: string }
  ): Promise<PaginatedResponse<Opportunity>> => {
    return await api.getPaginated<Opportunity>('/opportunities', params);
  },

  getKanbanBoard: async (pipelineId: string): Promise<KanbanBoard> => {
    const res = await api.get<KanbanBoard>(`/opportunities/kanban/${pipelineId}`);
    return res.data;
  },

  getPipelineMetrics: async (): Promise<PipelineMetrics> => {
    const res = await api.get<PipelineMetrics>('/opportunities/metrics');
    return res.data;
  },

  createOpportunity: async (payload: OpportunityCreatePayload): Promise<Opportunity> => {
    const res = await api.post<Opportunity>('/opportunities', payload);
    return res.data;
  },

  transitionOpportunityStage: async (
    id: string,
    stageId: string,
    winLossReason?: string
  ): Promise<Opportunity> => {
    const res = await api.post<Opportunity>(`/opportunities/${id}/transition`, {
      stage_id: stageId,
      win_loss_reason: winLossReason,
    });
    return res.data;
  },

  deleteOpportunity: async (id: string): Promise<void> => {
    await api.delete(`/opportunities/${id}`);
  },
};
