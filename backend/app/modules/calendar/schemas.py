from datetime import datetime
import enum
from typing import Any, Dict, Optional
from pydantic import BaseModel, Field
from app.modules.activities.models import ActivityType


class CalendarEventType(str, enum.Enum):
    MEETING = "MEETING"
    CALL = "CALL"
    TASK_DUE = "TASK_DUE"
    DEAL_FOLLOWUP = "DEAL_FOLLOWUP"
    QUOTE_EXPIRY = "QUOTE_EXPIRY"
    INVOICE_DUE = "INVOICE_DUE"


class CalendarEvent(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    event_type: CalendarEventType
    start_time: datetime
    end_time: Optional[datetime] = None
    is_all_day: bool = False
    customer_id: Optional[str] = None
    customer_name: Optional[str] = None
    entity_id: Optional[str] = None
    entity_type: Optional[str] = None
    status: Optional[str] = None
    color: str = "brand"
    metadata: Dict[str, Any] = Field(default_factory=dict)


class ScheduleMeetingPayload(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    activity_type: ActivityType = ActivityType.MEETING
    start_time: datetime
    duration_minutes: int = Field(default=30, ge=5, le=480)
    customer_id: Optional[str] = None
    contact_id: Optional[str] = None
    description: Optional[str] = None
    meeting_link: Optional[str] = None
