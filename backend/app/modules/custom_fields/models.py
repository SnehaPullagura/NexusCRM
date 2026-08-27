from datetime import datetime, timezone
import enum
from typing import Any, Dict, List, Optional
from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.shared.models import Base, TenantMixin, TimestampMixin, UUIDPrimaryKeyMixin


class CustomFieldType(str, enum.Enum):
    TEXT = "TEXT"
    NUMBER = "NUMBER"
    CURRENCY = "CURRENCY"
    DATE = "DATE"
    SELECT = "SELECT"
    MULTI_SELECT = "MULTI_SELECT"
    BOOLEAN = "BOOLEAN"
    URL = "URL"
    EMAIL = "EMAIL"
    PHONE = "PHONE"


class CustomFieldDefinition(Base, UUIDPrimaryKeyMixin, TenantMixin, TimestampMixin):
    """Schema definition for dynamic tenant custom attributes."""

    __tablename__ = "custom_field_definitions"

    entity_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True,
    )  # e.g. "CUSTOMER", "OPPORTUNITY", "LEAD", "CONTACT", "QUOTE", "INVOICE"
    field_key: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
    )
    label: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    field_type: Mapped[CustomFieldType] = mapped_column(
        Enum(CustomFieldType),
        nullable=False,
    )
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    placeholder: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    is_required: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )
    default_value: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    options: Mapped[Optional[List[str]]] = mapped_column(
        JSON,
        nullable=True,
    )  # Allowed choices for SELECT / MULTI_SELECT
    validation_regex: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    min_value: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True,
    )
    max_value: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True,
    )
    sort_order: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    values = relationship(
        "CustomFieldValue",
        back_populates="definition",
        cascade="all, delete-orphan",
    )


class CustomFieldValue(Base, UUIDPrimaryKeyMixin, TenantMixin, TimestampMixin):
    """Storage for instantiated custom field values for specific CRM entities."""

    __tablename__ = "custom_field_values"

    field_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("custom_field_definitions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    entity_id: Mapped[str] = mapped_column(
        String(36),
        nullable=False,
        index=True,
    )
    value_text: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    value_number: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True,
    )
    value_date: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    value_json: Mapped[Optional[Any]] = mapped_column(
        JSON,
        nullable=True,
    )

    definition = relationship("CustomFieldDefinition", back_populates="values")
