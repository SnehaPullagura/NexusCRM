from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class MaskingStrategy(str, enum.Enum):
    HASH_SHA256 = "HASH_SHA256"
    REDACT_FULL = "REDACT_FULL"
    PARTIAL_MASK = "PARTIAL_MASK"
    TOKENIZE = "TOKENIZE"


class DLPRule(Base):
    __tablename__ = "dlp_rules"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    organization_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    pattern_category: Mapped[str] = mapped_column(String(100), default="PII", nullable=False)  # PII, FINANCIAL, AUTH_TOKENS
    regex_pattern: Mapped[str] = mapped_column(String(500), nullable=False)
    strategy: Mapped[MaskingStrategy] = mapped_column(Enum(MaskingStrategy), default=MaskingStrategy.PARTIAL_MASK, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
