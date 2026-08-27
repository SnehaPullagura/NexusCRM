from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class DomainSslStatus(str, enum.Enum):
    PENDING_DNS = "PENDING_DNS"
    PROVISIONING = "PROVISIONING"
    ISSUED_ACTIVE = "ISSUED_ACTIVE"
    FAILED = "FAILED"


class WhiteLabelBranding(Base):
    __tablename__ = "white_label_branding"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, unique=True, index=True)
    company_display_name: Mapped[str] = mapped_column(String(255), default="NexusCRM Enterprise", nullable=False)
    custom_cname_domain: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    ssl_status: Mapped[DomainSslStatus] = mapped_column(Enum(DomainSslStatus), default=DomainSslStatus.ISSUED_ACTIVE, nullable=False)
    primary_brand_color: Mapped[str] = mapped_column(String(20), default="#0284c7", nullable=False)
    accent_brand_color: Mapped[str] = mapped_column(String(20), default="#38bdf8", nullable=False)
    logo_dark_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    favicon_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    custom_help_link: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    email_footer_html: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
