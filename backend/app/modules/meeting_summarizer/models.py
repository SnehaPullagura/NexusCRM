from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class MeetingType(str, enum.Enum):
    EXECUTIVE_DISCOVERY = "EXECUTIVE_DISCOVERY"
    TECHNICAL_DEEP_DIVE = "TECHNICAL_DEEP_DIVE"
    COMMERCIAL_NEGOTIATION = "COMMERCIAL_NEGOTIATION"
    QUARTERLY_BUSINESS_REVIEW = "QUARTERLY_BUSINESS_REVIEW"


class MeetingSummary(Base):
    __tablename__ = "meeting_summaries"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    meeting_title: Mapped[str] = mapped_column(String(255), nullable=False)
    attendees: Mapped[List[str]] = mapped_column(JSON, default=list)
    meeting_type: Mapped[MeetingType] = mapped_column(Enum(MeetingType), default=MeetingType.EXECUTIVE_DISCOVERY, nullable=False)
    executive_summary: Mapped[str] = mapped_column(Text, nullable=False)
    key_decisions: Mapped[List[str]] = mapped_column(JSON, default=list)
    action_items: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list)
    customer_sentiment_score: Mapped[float] = mapped_column(Float, default=0.92)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
