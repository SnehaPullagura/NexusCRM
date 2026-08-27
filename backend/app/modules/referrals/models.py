from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class AttributionModelType(str, enum.Enum):
    FIRST_TOUCH = "FIRST_TOUCH"
    LAST_TOUCH = "LAST_TOUCH"
    LINEAR = "LINEAR"
    W_SHAPED = "W_SHAPED"


class ReferralLedgerEntry(Base):
    __tablename__ = "referral_ledger_entries"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    partner_name: Mapped[str] = mapped_column(String(255), nullable=False)
    opportunity_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    opportunity_name: Mapped[str] = mapped_column(String(255), nullable=False)
    deal_amount: Mapped[float] = mapped_column(Float, nullable=False)
    commission_rate_percentage: Mapped[float] = mapped_column(Float, default=15.0)
    payout_amount: Mapped[float] = mapped_column(Float, nullable=False)
    attribution_model: Mapped[AttributionModelType] = mapped_column(Enum(AttributionModelType), default=AttributionModelType.W_SHAPED, nullable=False)
    is_settled: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
