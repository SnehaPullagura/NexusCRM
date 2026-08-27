from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class WarRoomStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    CONCLUDED = "CONCLUDED"
    ARCHIVED = "ARCHIVED"


class CollaborationWarRoom(Base):
    __tablename__ = "collaboration_war_rooms"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    opportunity_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[WarRoomStatus] = mapped_column(Enum(WarRoomStatus), default=WarRoomStatus.ACTIVE, nullable=False)
    active_participants: Mapped[List[str]] = mapped_column(JSON, default=list)
    whiteboard_canvas_state: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    pinned_notes: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list)
    created_by: Mapped[str] = mapped_column(String(36), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
