from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.event_store.models import EventStreamType


class DomainEventRecordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    stream_type: EventStreamType
    aggregate_id: str
    event_name: str
    version: int
    event_payload: Dict[str, Any]
    actor_user_id: str
    occurred_at: datetime


class AppendEventRequest(BaseModel):
    stream_type: EventStreamType
    aggregate_id: str
    event_name: str
    event_payload: Dict[str, Any] = Field(default_factory=dict)
