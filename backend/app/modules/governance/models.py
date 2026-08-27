from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class ComplianceStandard(str, enum.Enum):
    SOC2_TYPE2 = "SOC2_TYPE2"
    GDPR_EU = "GDPR_EU"
    HIPAA_HEALTH = "HIPAA_HEALTH"
    ISO_27001 = "ISO_27001"
    PCI_DSS = "PCI_DSS"
    CCPA_CPRA = "CCPA_CPRA"


class ScanStatus(str, enum.Enum):
    PASSED = "PASSED"
    WARNINGS_FOUND = "WARNINGS_FOUND"
    CRITICAL_BREACH = "CRITICAL_BREACH"
    IN_PROGRESS = "IN_PROGRESS"


class MaskingStrategy(str, enum.Enum):
    FULL_REDACT = "FULL_REDACT"
    PARTIAL_MASK_EMAIL = "PARTIAL_MASK_EMAIL"
    HASH_SHA256 = "HASH_SHA256"
    TOKENIZE = "TOKENIZE"


class DataRetentionPolicy(Base):
    __tablename__ = "data_retention_policies"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    entity_name: Mapped[str] = mapped_column(String(100), nullable=False)
    retention_period_days: Mapped[int] = mapped_column(Integer, default=365)
    action_on_expiry: Mapped[str] = mapped_column(String(50), default="HARD_DELETE")  # HARD_DELETE, ANONYMIZE, ARCHIVE
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


class ComplianceScanResult(Base):
    __tablename__ = "compliance_scan_results"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    standard: Mapped[ComplianceStandard] = mapped_column(Enum(ComplianceStandard), nullable=False)
    status: Mapped[ScanStatus] = mapped_column(Enum(ScanStatus), nullable=False)
    score_percentage: Mapped[float] = mapped_column(Integer, default=100)
    passed_controls: Mapped[int] = mapped_column(Integer, default=0)
    failed_controls: Mapped[int] = mapped_column(Integer, default=0)
    findings: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list)
    remediation_steps: Mapped[List[str]] = mapped_column(JSON, default=list)
    scanned_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)
