from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class RiskLevel(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class PredictiveDealScore(Base):
    __tablename__ = "predictive_deal_scores"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    opportunity_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    win_probability: Mapped[float] = mapped_column(Float, default=0.75)  # 0.0 to 1.0
    predicted_deal_value: Mapped[float] = mapped_column(Float, default=150000.0)
    top_positive_factors: Mapped[List[str]] = mapped_column(JSON, default=list)
    top_negative_factors: Mapped[List[str]] = mapped_column(JSON, default=list)
    recommended_next_action: Mapped[str] = mapped_column(String(255), default="Schedule executive sponsor alignment call")
    scored_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)


class CustomerChurnAlert(Base):
    __tablename__ = "customer_churn_alerts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    customer_id: Mapped[str] = mapped_column(String(36), ForeignKey("customers.id", ondelete="CASCADE"), nullable=False, index=True)
    churn_probability: Mapped[float] = mapped_column(Float, default=0.35)
    risk_level: Mapped[RiskLevel] = mapped_column(Enum(RiskLevel), default=RiskLevel.MEDIUM, nullable=False)
    risk_drivers: Mapped[List[str]] = mapped_column(JSON, default=list)
    mitigation_playbook: Mapped[str] = mapped_column(String(255), default="Trigger Customer Success Executive Escalation")
    is_resolved: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
