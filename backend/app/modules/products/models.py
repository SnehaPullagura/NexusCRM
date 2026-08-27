import enum
from typing import Optional
from sqlalchemy import Boolean, Enum, Float, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.shared.models import AuditMixin, Base, TenantMixin, TimestampMixin, UUIDPrimaryKeyMixin


class BillingType(str, enum.Enum):
    ONE_TIME = "ONE_TIME"
    RECURRING_MONTHLY = "RECURRING_MONTHLY"
    RECURRING_ANNUAL = "RECURRING_ANNUAL"
    USAGE_BASED = "USAGE_BASED"


class Product(Base, UUIDPrimaryKeyMixin, TenantMixin, AuditMixin, TimestampMixin):
    """Product catalog SKU entity with unit pricing and recurring billing terms."""

    __tablename__ = "products"

    name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        index=True,
    )
    sku: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
    )
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    unit_price: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    billing_type: Mapped[BillingType] = mapped_column(
        Enum(BillingType),
        default=BillingType.RECURRING_ANNUAL,
        nullable=False,
    )
    currency: Mapped[str] = mapped_column(
        String(10),
        default="USD",
        nullable=False,
    )
    category: Mapped[str] = mapped_column(
        String(100),
        default="Software",
        nullable=False,
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )
