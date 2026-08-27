from datetime import datetime
import enum
from typing import Optional
from sqlalchemy import DateTime, Enum, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.shared.models import AuditMixin, Base, TenantMixin, TimestampMixin, UUIDPrimaryKeyMixin


class QuoteStatus(str, enum.Enum):
    DRAFT = "DRAFT"
    SENT = "SENT"
    ACCEPTED = "ACCEPTED"
    REJECTED = "REJECTED"
    EXPIRED = "EXPIRED"


class Quote(Base, UUIDPrimaryKeyMixin, TenantMixin, AuditMixin, TimestampMixin):
    """CPQ sales proposal quote document."""

    __tablename__ = "quotes"

    quote_number: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    customer_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("customers.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    opportunity_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("opportunities.id", ondelete="SET NULL"),
        nullable=True,
    )
    status: Mapped[QuoteStatus] = mapped_column(
        Enum(QuoteStatus),
        default=QuoteStatus.DRAFT,
        nullable=False,
        index=True,
    )
    subtotal: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    discount_percentage: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    discount_amount: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    tax_percentage: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    tax_amount: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    total_amount: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    valid_until: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    terms_and_conditions: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )
    notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
    )

    # Relationships
    customer: Mapped["app.modules.customers.models.Customer"] = relationship(
        "Customer",
        lazy="selectin",
    )
    opportunity: Mapped[Optional["app.modules.opportunities.models.Opportunity"]] = relationship(
        "Opportunity",
        lazy="selectin",
    )
    items: Mapped[list["QuoteItem"]] = relationship(
        "QuoteItem",
        back_populates="quote",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class QuoteItem(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    """Line item within a sales quote."""

    __tablename__ = "quote_items"

    quote_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("quotes.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    product_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("products.id", ondelete="SET NULL"),
        nullable=True,
    )
    description: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )
    quantity: Mapped[int] = mapped_column(
        Integer,
        default=1,
        nullable=False,
    )
    unit_price: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    discount_percentage: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    total_price: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )

    # Relationships
    quote: Mapped["Quote"] = relationship("Quote", back_populates="items")
    product: Mapped[Optional["app.modules.products.models.Product"]] = relationship(
        "Product",
        lazy="selectin",
    )
