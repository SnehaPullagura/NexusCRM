export type WorkflowTriggerType =
  | 'ENTITY_CREATED'
  | 'ENTITY_UPDATED'
  | 'STAGE_CHANGED'
  | 'SLA_BREACH'
  | 'HEALTH_SCORE_DROPPED'
  | 'WEBHOOK_RECEIVED'
  | 'SCHEDULED_CRON'
  | 'MANUAL_TRIGGER';

export type WorkflowStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'ARCHIVED';

export type WorkflowExecutionStatus = 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';

export interface WorkflowDefinition {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  status: WorkflowStatus;
  trigger_type: WorkflowTriggerType;
  trigger_config: Record<string, any>;
  nodes: Array<{
    id: string;
    type: string;
    position?: { x: number; y: number };
    data: {
      label: string;
      node_type: 'TRIGGER' | 'CONDITION' | 'ACTION' | 'DELAY';
      config?: Record<string, any>;
    };
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    label?: string;
  }>;
  version: number;
  execution_count: number;
  last_executed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface WorkflowDefinitionCreate {
  name: string;
  description?: string;
  trigger_type: WorkflowTriggerType;
  trigger_config?: Record<string, any>;
  nodes: any[];
  edges: any[];
  status?: WorkflowStatus;
}

export interface WorkflowExecution {
  id: string;
  workflow_id: string;
  organization_id: string;
  status: WorkflowExecutionStatus;
  trigger_event: string;
  trigger_payload: Record<string, any>;
  steps_completed: number;
  total_steps: number;
  execution_log: Array<{
    node_id: string;
    label: string;
    node_type: string;
    status: string;
    details?: any;
    result?: any;
    timestamp: string;
  }>;
  error_message?: string;
  duration_ms: number;
  created_at: string;
  completed_at?: string;
}

export interface WorkflowTemplateItem {
  id: string;
  title: string;
  description: string;
  category: string;
  trigger_type: WorkflowTriggerType;
  nodes: any[];
  edges: any[];
  icon: string;
}
