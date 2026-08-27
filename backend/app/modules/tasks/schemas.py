from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.customers.schemas import CustomerResponse
from app.modules.identity.schemas import UserResponse
from app.modules.tasks.models import TaskPriority, TaskStatus, TaskType


class TaskCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: Optional[str] = None
    task_type: TaskType = Field(default=TaskType.FOLLOW_UP)
    priority: TaskPriority = Field(default=TaskPriority.MEDIUM)
    due_date: Optional[datetime] = None
    reminder_at: Optional[datetime] = None
    assigned_to_id: Optional[str] = None
    customer_id: Optional[str] = None
    contact_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    lead_id: Optional[str] = None


class TaskUpdateRequest(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = None
    task_type: Optional[TaskType] = None
    priority: Optional[TaskPriority] = None
    status: Optional[TaskStatus] = None
    due_date: Optional[datetime] = None
    reminder_at: Optional[datetime] = None
    assigned_to_id: Optional[str] = None
    customer_id: Optional[str] = None
    contact_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    lead_id: Optional[str] = None


class TaskStatusUpdateRequest(BaseModel):
    status: TaskStatus
    completion_notes: Optional[str] = None


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    title: str
    description: Optional[str] = None
    task_type: TaskType
    priority: TaskPriority
    status: TaskStatus
    due_date: Optional[datetime] = None
    reminder_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    is_overdue: bool
    assigned_to_id: Optional[str] = None
    customer_id: Optional[str] = None
    contact_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    lead_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    customer: Optional[CustomerResponse] = None
    assigned_to: Optional[UserResponse] = None


class TaskDetailResponse(TaskResponse):
    pass


class TaskStatsResponse(BaseModel):
    total_tasks: int
    pending_tasks: int
    overdue_tasks: int
    completed_tasks: int
    high_priority_tasks: int
