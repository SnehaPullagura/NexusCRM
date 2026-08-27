from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class IntentSurgeLevel(str, enum.Enum):
    LOW = "LOW"
    MODERATE = "MODERATE"
    HIGH = "HIGH"
    SURGING = "SURGING"


class BuyerIntentSignal(Base):
    __tablename__ = "buyer_intent_signals"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    company_domain: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    company_name: Mapped[str] = mapped_column(String(255), nullable=False)
    intent_score: Mapped[int] = mapped_column(Integer, default=75, nullable=False)  # 0 to 100
    surge_level: Mapped[IntentSurgeLevel] = mapped_column(Enum(IntentSurgeLevel), default=IntentSurgeLevel.HIGH, nullable=False)
    researched_topics: Mapped[List[str]] = mapped_column(JSON, default=list)
    technographic_stack: Mapped[List[str]] = mapped_column(JSON, default=list)
    estimated_employee_count: Mapped[int] = mapped_column(Integer, default=500)
    industry: Mapped[str] = mapped_column(String(100), default="Enterprise Software")
    headquarters_country: Mapped[str] = mapped_column(String(100), default="United States")
    last_surged_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
