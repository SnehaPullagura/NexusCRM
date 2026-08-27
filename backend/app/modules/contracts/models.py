from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class ContractStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    INTERNAL_REVIEW = "INTERNAL_REVIEW"
    CUSTOMER_REVIEW = "CUSTOMER_REVIEW"
    PENDING_SIGNATURE = "PENDING_SIGNATURE"
    EXECUTED = "EXECUTED"
    ACTIVE = "ACTIVE"
    EXPIRED = "EXPIRED"
    TERMINATED = "TERMINATED"
    RENEWED = "RENEWED"


class ContractType(str, enum.Enum):
    MASTER_SERVICES_AGREEMENT = "MASTER_SERVICES_AGREEMENT"
    STATEMENT_OF_WORK = "STATEMENT_OF_WORK"
    NON_DISCLOSURE_AGREEMENT = "NON_DISCLOSURE_AGREEMENT"
    SERVICE_LEVEL_AGREEMENT = "SERVICE_LEVEL_AGREEMENT"
    ORDER_FORM = "ORDER_FORM"
    DATA_PROCESSING_AGREEMENT = "DATA_PROCESSING_AGREEMENT"


class SignatureStatus(str, enum.Enum):
    NOT_SENT = "NOT_SENT"
    DELIVERED = "DELIVERED"
    VIEWED = "VIEWED"
    SIGNED = "SIGNED"
    DECLINED = "DECLINED"


class Contract(Base):
    __tablename__ = "contracts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    customer_id: Mapped[str] = mapped_column(String(36), ForeignKey("customers.id", ondelete="CASCADE"), nullable=False, index=True)
    opportunity_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    quote_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    contract_number: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    contract_type: Mapped[ContractType] = mapped_column(Enum(ContractType), default=ContractType.MASTER_SERVICES_AGREEMENT, nullable=False)
    status: Mapped[ContractStatus] = mapped_column(Enum(ContractStatus), default=ContractStatus.DRAFT, nullable=False, index=True)
    total_value: Mapped[float] = mapped_column(Float, default=0.0)
    annual_recurring_value: Mapped[float] = mapped_column(Float, default=0.0)
    currency: Mapped[str] = mapped_column(String(3), default="USD")
    start_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    end_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    auto_renew: Mapped[bool] = mapped_column(Boolean, default=True)
    renewal_notice_days: Mapped[int] = mapped_column(Integer, default=30)
    clauses: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list)
    terms_and_conditions: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    signers: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list)
    signature_audit_trail: Mapped[List[Dict[str, Any]]] = mapped_column(JSON, default=list)
    executed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
