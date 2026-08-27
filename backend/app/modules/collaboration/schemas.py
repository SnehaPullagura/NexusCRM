from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.modules.collaboration.models import WarRoomStatus


class WarRoomCreate(BaseModel):
    title: str = Field(..., max_length=255)
    description: Optional[str] = None
    opportunity_id: Optional[str] = None


class WarRoomResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    opportunity_id: Optional[str] = None
    title: str
    description: Optional[str] = None
    status: WarRoomStatus
    active_participants: List[str]
    whiteboard_canvas_state: Dict[str, Any]
    pinned_notes: List[Dict[str, Any]]
    created_by: str
    created_at: datetime
    updated_at: datetime


class AddNoteRequest(BaseModel):
    author_name: str
    content: str
    color: str = "#0284c7"
