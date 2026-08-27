from datetime import datetime, timezone
import enum
from typing import Optional
from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.shared.models import Base, TenantMixin, TimestampMixin, UUIDPrimaryKeyMixin


class ActivityType(str, enum.Enum):
    CALL = "CALL"
    EMAIL = "EMAIL"
    MEETING = "MEETING"
    NOTE = "NOTE"
    TASK = "TASK"
    DEMO = "DEMO"
    STATUS_CHANGE = "STATUS_CHANGE"


class Activity(Base, UUIDPrimaryKeyMixin, TenantMixin, TimestampMixin):
    """Polymorphic CRM activity / customer interaction event."""

    __tablename__ = "activities"

    activity_type: Mapped[ActivityType] = mapped_column(
        Enum(ActivityType),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    duration_minutes: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
        default=0,
    )
    performed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True,
    )
    performed_by_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Polymorphic associations
    customer_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("customers.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    contact_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("contacts.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    opportunity_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        nullable=True,
        index=True,
    )
    metadata_json: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # Relationships
    customer: Mapped[Optional["app.modules.customers.models.Customer"]] = relationship(
        "Customer",
        back_populates="activities",
        lazy="selectin",
    )
    contact: Mapped[Optional["app.modules.contacts.models.Contact"]] = relationship(
        "Contact",
        back_populates="activities",
        lazy="selectin",
    )
    performed_by: Mapped["app.modules.identity.models.User"] = relationship(
        "User",
        lazy="selectin",
    )
