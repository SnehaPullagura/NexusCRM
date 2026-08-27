from datetime import datetime, timezone
import enum
from typing import Any, Dict, Optional
from sqlalchemy import DateTime, Enum, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.shared.models import Base, TenantMixin, TimestampMixin, UUIDPrimaryKeyMixin


class AuditActionType(str, enum.Enum):
    CREATE = "CREATE"
    UPDATE = "UPDATE"
    DELETE = "DELETE"
    STATUS_CHANGE = "STATUS_CHANGE"
    ANONYMIZE = "ANONYMIZE"
    EXPORT = "EXPORT"


class AuditLog(Base, UUIDPrimaryKeyMixin, TenantMixin, TimestampMixin):
    """Immutable enterprise audit log ledger capturing all entity mutations and security events."""

    __tablename__ = "audit_logs"

    user_id: Mapped[str] = mapped_column(
        String(36),
        nullable=False,
        index=True,
    )
    user_email: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True,
    )
    action: Mapped[AuditActionType] = mapped_column(
        Enum(AuditActionType),
        nullable=False,
        index=True,
    )
    entity_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True,
    )  # e.g. "CUSTOMER", "OPPORTUNITY", "LEAD", "QUOTE", "INVOICE"
    entity_id: Mapped[str] = mapped_column(
        String(36),
        nullable=False,
        index=True,
    )
    entity_name: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    before_state: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
    )
    after_state: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
    )
    diff: Mapped[Optional[Dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
    )
    ip_address: Mapped[Optional[str]] = mapped_column(
        String(45),
        nullable=True,
    )
    user_agent: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
    )
