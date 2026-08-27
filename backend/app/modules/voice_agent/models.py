from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class ObjectionType(str, enum.Enum):
    PRICING_BUDGET = "PRICING_BUDGET"
    COMPETITOR_MENTION = "COMPETITOR_MENTION"
    SECURITY_COMPLIANCE = "SECURITY_COMPLIANCE"
    IMPLEMENTATION_TIMELINE = "IMPLEMENTATION_TIMELINE"


class LiveCallCue(Base):
    __tablename__ = "live_call_cues"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    call_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    transcript_snippet: Mapped[str] = mapped_column(Text, nullable=False)
    objection_type: Mapped[ObjectionType] = mapped_column(Enum(ObjectionType), nullable=False)
    suggested_rebuttal: Mapped[str] = mapped_column(Text, nullable=False)
    confidence_score: Mapped[float] = mapped_column(Float, default=0.92)
    detected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
