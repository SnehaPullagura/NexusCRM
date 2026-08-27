from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class EventStreamType(str, enum.Enum):
    OPPORTUNITY = "OPPORTUNITY"
    CUSTOMER = "CUSTOMER"
    QUOTE = "QUOTE"
    CONTRACT = "CONTRACT"
    BILLING = "BILLING"


class DomainEventRecord(Base):
    __tablename__ = "domain_event_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    stream_type: Mapped[EventStreamType] = mapped_column(Enum(EventStreamType), nullable=False, index=True)
    aggregate_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    event_name: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    event_payload: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    actor_user_id: Mapped[str] = mapped_column(String(36), nullable=False)
    occurred_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
