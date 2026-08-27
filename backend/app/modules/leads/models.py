from datetime import datetime
import enum
from typing import Optional
from sqlalchemy import DateTime, Enum, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.shared.models import AuditMixin, Base, TenantMixin, TimestampMixin, UUIDPrimaryKeyMixin


class LeadStatus(str, enum.Enum):
    NEW = "NEW"
    CONTACTED = "CONTACTED"
    QUALIFIED = "QUALIFIED"
    UNQUALIFIED = "UNQUALIFIED"
    CONVERTED = "CONVERTED"


class LeadSource(str, enum.Enum):
    WEBSITE = "WEBSITE"
    ORGANIC_SEARCH = "ORGANIC_SEARCH"
    PAID_ADS = "PAID_ADS"
    REFERRAL = "REFERRAL"
    COLD_OUTREACH = "COLD_OUTREACH"
    EVENT_CONFERENCE = "EVENT_CONFERENCE"
    PARTNER = "PARTNER"
    OTHER = "OTHER"


class LeadPriority(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    URGENT = "URGENT"


class Lead(Base, UUIDPrimaryKeyMixin, TenantMixin, AuditMixin, TimestampMixin):
    """Inbound or outbound sales lead record."""

    __tablename__ = "leads"

    first_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )
    last_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )
    email: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True,
    )
    phone: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
    )
    company_name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        index=True,
    )
    job_title: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
    )
    status: Mapped[LeadStatus] = mapped_column(
        Enum(LeadStatus),
        default=LeadStatus.NEW,
        nullable=False,
        index=True,
    )
    source: Mapped[LeadSource] = mapped_column(
        Enum(LeadSource),
        default=LeadSource.WEBSITE,
        nullable=False,
    )
    priority: Mapped[LeadPriority] = mapped_column(
        Enum(LeadPriority),
        default=LeadPriority.MEDIUM,
        nullable=False,
    )
    score: Mapped[int] = mapped_column(
        Integer,
        default=50,
        nullable=False,
    )
    estimated_budget: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    industry: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
    )
    city: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
    )
    country: Mapped[str] = mapped_column(
        String(100),
        default="United States",
        nullable=False,
    )
    notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    assigned_to_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    # Conversion references
    converted_customer_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("customers.id", ondelete="SET NULL"),
        nullable=True,
    )
    converted_contact_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("contacts.id", ondelete="SET NULL"),
        nullable=True,
    )
    converted_opportunity_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        nullable=True,
    )
    converted_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    # Relationships
    assigned_to: Mapped[Optional["app.modules.identity.models.User"]] = relationship(
        "User",
        foreign_keys=[assigned_to_id],
        lazy="selectin",
    )
    converted_customer: Mapped[Optional["app.modules.customers.models.Customer"]] = relationship(
        "Customer",
        foreign_keys=[converted_customer_id],
        lazy="selectin",
    )

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}".strip()
