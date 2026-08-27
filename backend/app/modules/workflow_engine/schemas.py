from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.workflow_engine.models import (
    WorkflowExecutionStatus,
    WorkflowStatus,
    WorkflowTriggerType,
)


class WorkflowNodeData(BaseModel):
    label: str
    node_type: str  # TRIGGER, CONDITION, ACTION, DELAY
    config: Dict[str, Any] = Field(default_factory=dict)


class WorkflowCanvasNode(BaseModel):
    id: str
    type: str
    position: Dict[str, float] = Field(default_factory=lambda: {"x": 0.0, "y": 0.0})
    data: Dict[str, Any] = Field(default_factory=dict)


class WorkflowCanvasEdge(BaseModel):
    id: str
    source: str
    target: str
    sourceHandle: Optional[str] = None
    targetHandle: Optional[str] = None
    label: Optional[str] = None


class WorkflowDefinitionCreate(BaseModel):
    name: str = Field(..., max_length=255)
    description: Optional[str] = None
    trigger_type: WorkflowTriggerType
    trigger_config: Dict[str, Any] = Field(default_factory=dict)
    nodes: List[Dict[str, Any]] = Field(default_factory=list)
    edges: List[Dict[str, Any]] = Field(default_factory=list)
    status: WorkflowStatus = WorkflowStatus.ACTIVE


class WorkflowDefinitionUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[WorkflowStatus] = None
    trigger_type: Optional[WorkflowTriggerType] = None
    trigger_config: Optional[Dict[str, Any]] = None
    nodes: Optional[List[Dict[str, Any]]] = None
    edges: Optional[List[Dict[str, Any]]] = None


class WorkflowDefinitionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    name: str
    description: Optional[str] = None
    status: WorkflowStatus
    trigger_type: WorkflowTriggerType
    trigger_config: Dict[str, Any]
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    version: int
    execution_count: int
    last_executed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


class WorkflowExecutionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    workflow_id: str
    organization_id: str
    status: WorkflowExecutionStatus
    trigger_event: str
    trigger_payload: Dict[str, Any]
    steps_completed: int
    total_steps: int
    execution_log: List[Dict[str, Any]]
    error_message: Optional[str] = None
    duration_ms: int
    created_at: datetime
    completed_at: Optional[datetime] = None


class TriggerWorkflowRequest(BaseModel):
    event_type: str
    payload: Dict[str, Any] = Field(default_factory=dict)
    dry_run: bool = False


class WorkflowTemplateItem(BaseModel):
    id: str
    title: str
    description: str
    category: str
    trigger_type: WorkflowTriggerType
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    icon: str
