import { api } from './apiClient';
import {
  WorkflowDefinition,
  WorkflowDefinitionCreate,
  WorkflowExecution,
  WorkflowTemplateItem,
} from '../types/workflows';

export const workflowService = {
  getTemplates: async (): Promise<WorkflowTemplateItem[]> => {
    const res = await api.get<{ success: boolean; data: WorkflowTemplateItem[] }>('/workflows/templates');
    return res.data.data;
  },

  listWorkflows: async (): Promise<WorkflowDefinition[]> => {
    const res = await api.get<{ success: boolean; data: WorkflowDefinition[] }>('/workflows');
    return res.data.data;
  },

  getWorkflow: async (id: string): Promise<WorkflowDefinition> => {
    const res = await api.get<{ success: boolean; data: WorkflowDefinition }>(`/workflows/${id}`);
    return res.data.data;
  },

  createWorkflow: async (payload: WorkflowDefinitionCreate): Promise<WorkflowDefinition> => {
    const res = await api.post<{ success: boolean; data: WorkflowDefinition }>('/workflows', payload);
    return res.data.data;
  },

  updateWorkflow: async (id: string, payload: Partial<WorkflowDefinitionCreate>): Promise<WorkflowDefinition> => {
    const res = await api.put<{ success: boolean; data: WorkflowDefinition }>(`/workflows/${id}`, payload);
    return res.data.data;
  },

  deleteWorkflow: async (id: string): Promise<void> => {
    await api.delete(`/workflows/${id}`);
  },

  executeWorkflow: async (id: string, eventType: string, payload: any, dryRun = false): Promise<WorkflowExecution> => {
    const res = await api.post<{ success: boolean; data: WorkflowExecution }>(`/workflows/${id}/execute`, {
      event_type: eventType,
      payload,
      dry_run: dryRun,
    });
    return res.data.data;
  },

  listExecutions: async (workflowId?: string): Promise<WorkflowExecution[]> => {
    const res = await api.get<{ success: boolean; data: WorkflowExecution[] }>('/workflows/executions/logs', {
      params: workflowId ? { workflow_id: workflowId } : undefined,
    });
    return res.data.data;
  },
};
