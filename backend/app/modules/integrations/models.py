from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class IntegrationProvider(str, enum.Enum):
    SLACK = "SLACK"
    SALESFORCE = "SALESFORCE"
    HUBSPOT = "HUBSPOT"
    STRIPE = "STRIPE"
    JIRA = "JIRA"
    SENDGRID = "SENDGRID"
    ZAPIER = "ZAPIER"
    QUICKBOOKS = "QUICKBOOKS"
    SNOWFLAKE = "SNOWFLAKE"
    ZENDESK = "ZENDESK"
    GOOGLE_WORKSPACE = "GOOGLE_WORKSPACE"
    MICROSOFT_365 = "MICROSOFT_365"


class IntegrationStatus(str, enum.Enum):
    DISCONNECTED = "DISCONNECTED"
    CONNECTED = "CONNECTED"
    SYNCING = "SYNCING"
    ERROR = "ERROR"
    PAUSED = "PAUSED"


class SyncDirection(str, enum.Enum):
    INBOUND = "INBOUND"
    OUTBOUND = "OUTBOUND"
    BIDIRECTIONAL = "BIDIRECTIONAL"


class IntegrationConfig(Base):
    __tablename__ = "integration_configs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    provider: Mapped[IntegrationProvider] = mapped_column(Enum(IntegrationProvider), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    status: Mapped[IntegrationStatus] = mapped_column(
        Enum(IntegrationStatus), default=IntegrationStatus.DISCONNECTED, nullable=False
    )
    api_key_encrypted: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    access_token_encrypted: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    refresh_token_encrypted: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    webhook_secret: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    instance_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    sync_direction: Mapped[SyncDirection] = mapped_column(Enum(SyncDirection), default=SyncDirection.BIDIRECTIONAL)
    sync_frequency_minutes: Mapped[int] = mapped_column(Integer, default=15)
    field_mappings: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    settings: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    last_synced_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    last_error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    total_sync_count: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    sync_logs: Mapped[List["IntegrationSyncLog"]] = relationship(
        "IntegrationSyncLog", back_populates="config", cascade="all, delete-orphan"
    )


class IntegrationSyncLog(Base):
    __tablename__ = "integration_sync_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    config_id: Mapped[str] = mapped_column(String(36), ForeignKey("integration_configs.id", ondelete="CASCADE"), nullable=False, index=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    provider: Mapped[IntegrationProvider] = mapped_column(Enum(IntegrationProvider), nullable=False)
    sync_type: Mapped[str] = mapped_column(String(50), nullable=False)  # MANUAL, SCHEDULED, WEBHOOK_TRIGGER
    records_synced: Mapped[int] = mapped_column(Integer, default=0)
    records_failed: Mapped[int] = mapped_column(Integer, default=0)
    duration_ms: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(50), default="SUCCESS")  # SUCCESS, PARTIAL_SUCCESS, FAILED
    error_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    details: Mapped[Dict[str, Any]] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)

    config: Mapped["IntegrationConfig"] = relationship("IntegrationConfig", back_populates="sync_logs")
