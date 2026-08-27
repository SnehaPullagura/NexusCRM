from typing import Optional
from sqlalchemy import Boolean, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.shared.models import Base, TenantMixin, TimestampMixin, UUIDPrimaryKeyMixin


class Pipeline(Base, UUIDPrimaryKeyMixin, TenantMixin, TimestampMixin):
    """Sales revenue pipeline definition (e.g. Inbound, Enterprise Outbound)."""

    __tablename__ = "pipelines"

    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )
    description: Mapped[Optional[str]] = mapped_column(
        String(255),
        nullable=True,
    )
    is_default: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    # Relationships
    stages: Mapped[list["PipelineStage"]] = relationship(
        "PipelineStage",
        back_populates="pipeline",
        cascade="all, delete-orphan",
        order_by="PipelineStage.order_index",
        lazy="selectin",
    )
    opportunities: Mapped[list["app.modules.opportunities.models.Opportunity"]] = relationship(
        "Opportunity",
        back_populates="pipeline",
        lazy="selectin",
    )


class PipelineStage(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    """Individual milestone stage within a sales pipeline."""

    __tablename__ = "pipeline_stages"

    pipeline_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("pipelines.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )
    order_index: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False,
    )
    win_probability: Mapped[int] = mapped_column(
        Integer,
        default=20,
        nullable=False,
    )
    is_won_stage: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )
    is_lost_stage: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )
    color: Mapped[str] = mapped_column(
        String(20),
        default="#6366f1",
        nullable=False,
    )

    # Relationships
    pipeline: Mapped["Pipeline"] = relationship("Pipeline", back_populates="stages")
    opportunities: Mapped[list["app.modules.opportunities.models.Opportunity"]] = relationship(
        "Opportunity",
        back_populates="stage",
        lazy="selectin",
    )
