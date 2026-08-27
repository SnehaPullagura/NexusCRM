import enum
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.shared.models import Base, TimestampMixin, UUIDPrimaryKeyMixin


class NotificationType(str, enum.Enum):
    TASK_DUE = "TASK_DUE"
    DEAL_STAGE_CHANGED = "DEAL_STAGE_CHANGED"
    QUOTE_ACCEPTED = "QUOTE_ACCEPTED"
    PAYMENT_RECEIVED = "PAYMENT_RECEIVED"
    SYSTEM_ALERT = "SYSTEM_ALERT"
    SLA_WARNING = "SLA_WARNING"


class Notification(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    """Multi-tenant in-app notification entity."""

    __tablename__ = "notifications"

    organization_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("organizations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    notification_type: Mapped[NotificationType] = mapped_column(
        Enum(NotificationType, native_enum=False, length=50),
        default=NotificationType.SYSTEM_ALERT,
        nullable=False,
        index=True,
    )
    entity_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    entity_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    read_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    # Relationships
    user = relationship("User", lazy="selectin")
    organization = relationship("Organization", lazy="selectin")

    __table_args__ = (
        Index("ix_notifications_user_unread", "organization_id", "user_id", "is_read"),
    )
