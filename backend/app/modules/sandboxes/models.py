from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class SandboxType(str, enum.Enum):
    DEVELOPER = "DEVELOPER"
    STAGING = "STAGING"
    FULL_COPY = "FULL_COPY"


class SandboxStatus(str, enum.Enum):
    READY = "READY"
    REFRESHING = "REFRESHING"
    EXPIRED = "EXPIRED"


class TenantSandbox(Base):
    __tablename__ = "tenant_sandboxes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    sandbox_type: Mapped[SandboxType] = mapped_column(Enum(SandboxType), default=SandboxType.DEVELOPER, nullable=False)
    status: Mapped[SandboxStatus] = mapped_column(Enum(SandboxStatus), default=SandboxStatus.READY, nullable=False)
    subdomain_slug: Mapped[str] = mapped_column(String(100), nullable=False)
    data_record_count: Mapped[int] = mapped_column(Integer, default=150)
    created_by: Mapped[str] = mapped_column(String(36), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    last_refreshed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
