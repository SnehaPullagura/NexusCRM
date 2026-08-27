from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class HealthCategory(str, enum.Enum):
    CHAMPION = "CHAMPION"
    HEALTHY = "HEALTHY"
    NEUTRAL = "NEUTRAL"
    AT_RISK = "AT_RISK"
    CRITICAL_CHURN = "CRITICAL_CHURN"


class CustomerHealthRecord(Base):
    __tablename__ = "customer_health_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    customer_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    customer_name: Mapped[str] = mapped_column(String(255), nullable=False)
    composite_health_score: Mapped[int] = mapped_column(Integer, default=85)  # 0 - 100
    health_category: Mapped[HealthCategory] = mapped_column(Enum(HealthCategory), default=HealthCategory.HEALTHY, nullable=False)
    license_utilization_pct: Mapped[float] = mapped_column(Float, default=90.0)
    support_ticket_urgency: Mapped[str] = mapped_column(String(50), default="LOW")
    days_since_last_login: Mapped[int] = mapped_column(Integer, default=1)
    nps_score: Mapped[int] = mapped_column(Integer, default=9)
    risk_factors: Mapped[List[str]] = mapped_column(JSON, default=list)
    suggested_playbook_action: Mapped[str] = mapped_column(Text, nullable=False)
    calculated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
