from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class RetentionTarget(str, enum.Enum):
    AUDIT_LOGS = "AUDIT_LOGS"
    TELEPHONY_RECORDINGS = "TELEPHONY_RECORDINGS"
    CLOSED_OPPORTUNITIES = "CLOSED_OPPORTUNITIES"
    COMMUNICATION_EMAILS = "COMMUNICATION_EMAILS"


class RetentionPolicyRule(Base):
    __tablename__ = "retention_policy_rules"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    target_entity: Mapped[RetentionTarget] = mapped_column(Enum(RetentionTarget), nullable=False)
    retention_days: Mapped[int] = mapped_column(Integer, default=365)
    archive_to_cold_storage: Mapped[bool] = mapped_column(Boolean, default=True)
    legal_hold_override: Mapped[bool] = mapped_column(Boolean, default=False)
    compliance_standard: Mapped[str] = mapped_column(String(50), default="SOC2 / GDPR")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
