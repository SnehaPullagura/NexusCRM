from datetime import datetime, timezone
import enum
from typing import Optional
from sqlalchemy import DateTime, Enum, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.shared.models import AuditMixin, Base, TenantMixin, TimestampMixin, UUIDPrimaryKeyMixin


class OpportunityStatus(str, enum.Enum):
    OPEN = "OPEN"
    WON = "WON"
    LOST = "LOST"
    ABANDONED = "ABANDONED"


class Opportunity(Base, UUIDPrimaryKeyMixin, TenantMixin, AuditMixin, TimestampMixin):
    """Sales deal opportunity entity."""

    __tablename__ = "opportunities"

    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True,
    )
    customer_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("customers.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    pipeline_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("pipelines.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    stage_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("pipeline_stages.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )
    primary_contact_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("contacts.id", ondelete="SET NULL"),
        nullable=True,
    )
    assigned_to_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    amount: Mapped[float] = mapped_column(
        Float,
        default=0.0,
        nullable=False,
    )
    win_probability: Mapped[int] = mapped_column(
        Integer,
        default=20,
        nullable=False,
    )
    expected_close_date: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    actual_close_date: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    status: Mapped[OpportunityStatus] = mapped_column(
        Enum(OpportunityStatus),
        default=OpportunityStatus.OPEN,
        nullable=False,
        index=True,
    )
    win_loss_reason: Mapped[Optional[str]] = mapped_column(
        String(255),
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
    pipeline: Mapped["app.modules.pipelines.models.Pipeline"] = relationship(
        "Pipeline",
        back_populates="opportunities",
        lazy="selectin",
    )
    stage: Mapped["app.modules.pipelines.models.PipelineStage"] = relationship(
        "PipelineStage",
        back_populates="opportunities",
        lazy="selectin",
    )
    primary_contact: Mapped[Optional["app.modules.contacts.models.Contact"]] = relationship(
        "Contact",
        lazy="selectin",
    )
    assigned_to: Mapped[Optional["app.modules.identity.models.User"]] = relationship(
        "User",
        lazy="selectin",
    )

    @property
    def weighted_amount(self) -> float:
        return self.amount * (self.win_probability / 100.0)
