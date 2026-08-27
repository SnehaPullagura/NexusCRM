from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class PricingRuleType(str, enum.Enum):
    VOLUME_TIERED = "VOLUME_TIERED"
    BUNDLE_DISCOUNT = "BUNDLE_DISCOUNT"
    MULTI_YEAR_PREPAY = "MULTI_YEAR_PREPAY"
    CUSTOMER_TIER_DISCOUNT = "CUSTOMER_TIER_DISCOUNT"
    PROMOTIONAL_OVERRIDE = "PROMOTIONAL_OVERRIDE"


class CommissionModelType(str, enum.Enum):
    FLAT_PERCENTAGE = "FLAT_PERCENTAGE"
    TIERED_ACCELERATOR = "TIERED_ACCELERATOR"
    PROFIT_MARGIN_BASED = "PROFIT_MARGIN_BASED"
    SPIFF_BONUS = "SPIFF_BONUS"


class PricingRule(Base):
    __tablename__ = "pricing_rules"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    rule_type: Mapped[PricingRuleType] = mapped_column(Enum(PricingRuleType), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    priority: Mapped[int] = mapped_column(Integer, default=10)
    target_product_ids: Mapped[List[str]] = mapped_column(JSON, default=list)
    min_quantity: Mapped[int] = mapped_column(Integer, default=1)
    max_quantity: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    discount_percentage: Mapped[float] = mapped_column(Float, default=0.0)
    discount_amount: Mapped[float] = mapped_column(Float, default=0.0)
    conditions: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    valid_from: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    valid_until: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )


class SalesCommissionPlan(Base):
    __tablename__ = "sales_commission_plans"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    rep_user_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    plan_type: Mapped[CommissionModelType] = mapped_column(Enum(CommissionModelType), default=CommissionModelType.TIERED_ACCELERATOR)
    base_rate_percentage: Mapped[float] = mapped_column(Float, default=10.0)
    accelerator_threshold_percentage: Mapped[float] = mapped_column(Float, default=100.0)
    accelerator_rate_percentage: Mapped[float] = mapped_column(Float, default=15.0)
    annual_quota: Mapped[float] = mapped_column(Float, default=1000000.0)
    spiff_bonus_amount: Mapped[float] = mapped_column(Float, default=0.0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
