import enum
from typing import Optional
from sqlalchemy import BigInteger, Enum, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.shared.models import AuditMixin, Base, TenantMixin, TimestampMixin, UUIDPrimaryKeyMixin


class CustomerTier(str, enum.Enum):
    TIER_1 = "TIER_1"
    TIER_2 = "TIER_2"
    TIER_3 = "TIER_3"
    ENTERPRISE = "ENTERPRISE"


class CustomerStatus(str, enum.Enum):
    LEAD = "LEAD"
    PROSPECT = "PROSPECT"
    ACTIVE_CUSTOMER = "ACTIVE_CUSTOMER"
    CHURN_RISK = "CHURN_RISK"
    CHURNED = "CHURNED"
    VIP = "VIP"


class Customer(Base, UUIDPrimaryKeyMixin, TenantMixin, AuditMixin, TimestampMixin):
    """Customer account record entity."""

    __tablename__ = "customers"

    name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        index=True,
    )
    industry: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
        index=True,
    )
    tier: Mapped[CustomerTier] = mapped_column(
        Enum(CustomerTier),
        default=CustomerTier.TIER_2,
        nullable=False,
    )
    status: Mapped[CustomerStatus] = mapped_column(
        Enum(CustomerStatus),
        default=CustomerStatus.PROSPECT,
        nullable=False,
        index=True,
    )
    website: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    phone: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
    )
    email: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    annual_revenue: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    employee_count: Mapped[int] = mapped_column(
        Integer,
        default=1,
        nullable=False,
    )
    address: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    city: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
    )
    state: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
    )
    country: Mapped[str] = mapped_column(
        String(100),
        default="United States",
        nullable=False,
    )
    postal_code: Mapped[Optional[str]] = mapped_column(
        String(20),
        nullable=True,
    )
    health_score: Mapped[int] = mapped_column(
        Integer,
        default=75,
        nullable=False,
    )
    churn_risk_score: Mapped[int] = mapped_column(
        Integer,
        default=15,
        nullable=False,
    )
    tags: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
    )
    notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # Relationships
    contacts: Mapped[list["app.modules.contacts.models.Contact"]] = relationship(
        "Contact",
        back_populates="customer",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    activities: Mapped[list["app.modules.activities.models.Activity"]] = relationship(
        "Activity",
        back_populates="customer",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
