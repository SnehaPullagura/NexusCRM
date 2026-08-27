from datetime import datetime
from typing import Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.communications.models import (
    CommunicationChannel,
    CommunicationDirection,
    MessageStatus,
)


class TemplateCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    channel: CommunicationChannel = Field(default=CommunicationChannel.EMAIL)
    subject: Optional[str] = Field(default=None, max_length=255)
    body: str = Field(min_length=5)
    category: str = Field(default="Sales", max_length=50)


class TemplateUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    channel: Optional[CommunicationChannel] = None
    subject: Optional[str] = Field(default=None, max_length=255)
    body: Optional[str] = Field(default=None, min_length=5)
    category: Optional[str] = Field(default=None, max_length=50)
    is_active: Optional[bool] = None


class TemplateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    name: str
    channel: CommunicationChannel
    subject: Optional[str] = None
    body: str
    category: str
    is_active: bool
    created_at: datetime
    updated_at: datetime


class TemplatePreviewRequest(BaseModel):
    template_id: Optional[str] = None
    raw_body: Optional[str] = None
    raw_subject: Optional[str] = None
    variables: Dict[str, str] = Field(default_factory=dict)


class TemplatePreviewResponse(BaseModel):
    rendered_subject: Optional[str] = None
    rendered_body: str
    detected_variables: List[str] = Field(default_factory=list)


class MessageSendRequest(BaseModel):
    channel: CommunicationChannel = Field(default=CommunicationChannel.EMAIL)
    recipient: str = Field(min_length=1, max_length=255)
    subject: Optional[str] = Field(default=None, max_length=255)
    body: str = Field(min_length=1)
    template_id: Optional[str] = None
    customer_id: Optional[str] = None
    contact_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    lead_id: Optional[str] = None
    thread_id: Optional[str] = None


class MessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    channel: CommunicationChannel
    direction: CommunicationDirection
    sender: str
    recipient: str
    subject: Optional[str] = None
    body: str
    status: MessageStatus
    thread_id: Optional[str] = None
    sent_at: datetime
    template_id: Optional[str] = None
    customer_id: Optional[str] = None
    contact_id: Optional[str] = None
    opportunity_id: Optional[str] = None
    lead_id: Optional[str] = None
    created_at: datetime


class CommunicationStatsResponse(BaseModel):
    total_messages: int
    email_count: int
    sms_count: int
    whatsapp_count: int
    call_count: int
    inbound_count: int
    outbound_count: int
