from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class ControlStatus(str, enum.Enum):
    COMPLIANT = "COMPLIANT"
    AT_RISK = "AT_RISK"
    NON_COMPLIANT = "NON_COMPLIANT"


class SOC2ControlEvidence(Base):
    __tablename__ = "soc2_control_evidence"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    control_code: Mapped[str] = mapped_column(String(50), nullable=False, index=True)  # CC6.1, CC6.6, etc.
    control_name: Mapped[str] = mapped_column(String(255), nullable=False)
    trust_service_category: Mapped[str] = mapped_column(String(100), default="Security", nullable=False)
    status: Mapped[ControlStatus] = mapped_column(Enum(ControlStatus), default=ControlStatus.COMPLIANT, nullable=False)
    automated_evidence_summary: Mapped[str] = mapped_column(Text, nullable=False)
    evidence_payload: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    last_evaluated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
