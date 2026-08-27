from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class ErpSyncStatus(str, enum.Enum):
    SYNCED = "SYNCED"
    PENDING_POST = "PENDING_POST"
    VALIDATION_ERROR = "VALIDATION_ERROR"


class ErpJournalEntry(Base):
    __tablename__ = "erp_journal_entries"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    erp_system_name: Mapped[str] = mapped_column(String(50), default="NetSuite ERP", nullable=False)
    journal_entry_number: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    invoice_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    customer_name: Mapped[str] = mapped_column(String(255), nullable=False)
    amount: Mapped[float] = mapped_column(Float, nullable=False)
    currency: Mapped[str] = mapped_column(String(3), default="USD")
    gl_debit_account: Mapped[str] = mapped_column(String(100), default="1200 - Accounts Receivable")
    gl_credit_account: Mapped[str] = mapped_column(String(100), default="4000 - Subscription Revenue (ASC 606)")
    status: Mapped[ErpSyncStatus] = mapped_column(Enum(ErpSyncStatus), default=ErpSyncStatus.SYNCED, nullable=False)
    synced_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
