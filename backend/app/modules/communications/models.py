from datetime import datetime, timezone
import enum
from typing import Optional
from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.shared.models import AuditMixin, Base, TenantMixin, TimestampMixin, UUIDPrimaryKeyMixin


class CommunicationChannel(str, enum.Enum):
    EMAIL = "EMAIL"
    SMS = "SMS"
    WHATSAPP = "WHATSAPP"
    PHONE_CALL = "PHONE_CALL"
    INTERNAL_NOTE = "INTERNAL_NOTE"


class CommunicationDirection(str, enum.Enum):
    INBOUND = "INBOUND"
    OUTBOUND = "OUTBOUND"


class MessageStatus(str, enum.Enum):
    QUEUED = "QUEUED"
    SENT = "SENT"
    DELIVERED = "DELIVERED"
    READ = "READ"
    FAILED = "FAILED"
    RECEIVED = "RECEIVED"


class MessageTemplate(Base, UUIDPrimaryKeyMixin, TenantMixin, AuditMixin, TimestampMixin):
    """Reusable omnichannel message template with variable token placeholders."""

    __tablename__ = "message_templates"

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
        index=True,
    )
    channel: Mapped[CommunicationChannel] = mapped_column(
        Enum(CommunicationChannel),
        default=CommunicationChannel.EMAIL,
        nullable=False,
    )
    subject: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    body: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    category: Mapped[str] = mapped_column(
        String(50),
        default="Sales",
        nullable=False,
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )


class CommunicationMessage(Base, UUIDPrimaryKeyMixin, TenantMixin, AuditMixin, TimestampMixin):
    """Log entry of an omnichannel conversation touchpoint / message."""

    __tablename__ = "communication_messages"

    channel: Mapped[CommunicationChannel] = mapped_column(
        Enum(CommunicationChannel),
        default=CommunicationChannel.EMAIL,
        nullable=False,
        index=True,
    )
    direction: Mapped[CommunicationDirection] = mapped_column(
        Enum(CommunicationDirection),
        default=CommunicationDirection.OUTBOUND,
        nullable=False,
    )
    sender: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    recipient: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True,
    )
    subject: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    body: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )
    status: Mapped[MessageStatus] = mapped_column(
        Enum(MessageStatus),
        default=MessageStatus.SENT,
        nullable=False,
    )
    thread_id: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
        index=True,
    )
    sent_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Foreign Keys
    template_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("message_templates.id", ondelete="SET NULL"),
        nullable=True,
    )
    customer_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("customers.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    contact_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("contacts.id", ondelete="SET NULL"),
        nullable=True,
    )
    opportunity_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("opportunities.id", ondelete="SET NULL"),
        nullable=True,
    )
    lead_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("leads.id", ondelete="SET NULL"),
        nullable=True,
    )

    # Relationships
    customer: Mapped[Optional["app.modules.customers.models.Customer"]] = relationship(
        "Customer",
        lazy="selectin",
    )
    contact: Mapped[Optional["app.modules.contacts.models.Contact"]] = relationship(
        "Contact",
        lazy="selectin",
    )
    template: Mapped[Optional["MessageTemplate"]] = relationship(
        "MessageTemplate",
        lazy="selectin",
    )
