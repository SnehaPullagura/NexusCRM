from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.helpdesk.models import SLAStatus, TicketPriority, TicketStatus


class TicketCommentCreate(BaseModel):
    author_name: str
    body: str
    is_internal: bool = False


class TicketCommentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    ticket_id: str
    author_id: str
    author_name: str
    body: str
    is_internal: bool
    created_at: datetime


class TicketCreate(BaseModel):
    customer_id: str
    contact_id: Optional[str] = None
    subject: str = Field(..., max_length=255)
    description: str
    priority: TicketPriority = TicketPriority.MEDIUM
    category: str = "Technical Support"
    assigned_user_id: Optional[str] = None
    tags: List[str] = Field(default_factory=list)


class TicketUpdate(BaseModel):
    subject: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[TicketPriority] = None
    status: Optional[TicketStatus] = None
    assigned_user_id: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None


class TicketResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    customer_id: str
    contact_id: Optional[str] = None
    ticket_number: str
    subject: str
    description: str
    priority: TicketPriority
    status: TicketStatus
    assigned_user_id: Optional[str] = None
    category: str
    sla_status: SLAStatus
    first_response_due_at: Optional[datetime] = None
    first_response_at: Optional[datetime] = None
    resolution_due_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    tags: List[str]
    created_at: datetime
    updated_at: datetime


class HelpdeskMetrics(BaseModel):
    total_tickets: int
    open_tickets: int
    critical_tickets: int
    breached_tickets: int
    average_resolution_hours: float
    sla_compliance_percentage: float
    csat_score: float
