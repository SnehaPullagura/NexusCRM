from datetime import datetime, timezone
import enum
from typing import Optional
from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.shared.models import AuditMixin, Base, TenantMixin, TimestampMixin, UUIDPrimaryKeyMixin


class ImportJobStatus(str, enum.Enum):
    PENDING = "PENDING"
    VALIDATING = "VALIDATING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"


class ImportEntityType(str, enum.Enum):
    CUSTOMERS = "CUSTOMERS"
    CONTACTS = "CONTACTS"
    LEADS = "LEADS"
    PRODUCTS = "PRODUCTS"


class ImportJob(Base, UUIDPrimaryKeyMixin, TenantMixin, AuditMixin, TimestampMixin):
    """Audit record for bulk data ingestion jobs."""

    __tablename__ = "import_jobs"

    entity_type: Mapped[ImportEntityType] = mapped_column(
        Enum(ImportEntityType, native_enum=False, length=50),
        nullable=False,
        index=True,
    )
    status: Mapped[ImportJobStatus] = mapped_column(
        Enum(ImportJobStatus, native_enum=False, length=20),
        default=ImportJobStatus.PENDING,
        nullable=False,
        index=True,
    )
    filename: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    total_rows: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    imported_rows: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    failed_rows: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    error_log: Mapped[Optional[dict]] = mapped_column(
        JSON,
        nullable=True,
    )


class DataPipelineWebhook(Base, UUIDPrimaryKeyMixin, TenantMixin, AuditMixin, TimestampMixin):
    """Webhook destination subscription configuration."""

    __tablename__ = "data_pipeline_webhooks"

    name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    target_url: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
    )
    secret: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    events: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list,
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    deliveries: Mapped[list["DataPipelineWebhookDelivery"]] = relationship(
        "DataPipelineWebhookDelivery",
        back_populates="subscription",
        cascade="all, delete-orphan",
        order_by="desc(DataPipelineWebhookDelivery.created_at)",
    )


class DataPipelineWebhookDelivery(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    """Log of outbound webhook dispatch attempts."""

    __tablename__ = "data_pipeline_webhook_deliveries"

    subscription_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("data_pipeline_webhooks.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    event_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
    )
    payload: Mapped[dict] = mapped_column(
        JSON,
        nullable=False,
    )
    response_status: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
    )
    response_body: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    attempt_count: Mapped[int] = mapped_column(
        Integer,
        default=1,
        nullable=False,
    )
    is_success: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )
    delivered_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    subscription: Mapped[DataPipelineWebhook] = relationship(
        "DataPipelineWebhook",
        back_populates="deliveries",
    )


# Backward compatibility aliases
WebhookSubscription = DataPipelineWebhook
WebhookDelivery = DataPipelineWebhookDelivery
