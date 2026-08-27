from typing import Optional, Sequence
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.modules.pipelines.models import Pipeline, PipelineStage
from app.shared.repository import BaseRepository

DEFAULT_PIPELINE_TEMPLATES = [
    {
        "name": "Direct Inbound Sales",
        "description": "Standard pipeline for inbound web and marketing qualified sales leads",
        "is_default": True,
        "stages": [
            {"name": "Discovery & Needs", "order_index": 0, "win_probability": 10, "color": "#64748b"},
            {"name": "Qualification", "order_index": 1, "win_probability": 30, "color": "#0ea5e9"},
            {"name": "Proposal & Demo", "order_index": 2, "win_probability": 50, "color": "#6366f1"},
            {"name": "Negotiation & Security", "order_index": 3, "win_probability": 80, "color": "#f59e0b"},
            {"name": "Closed Won", "order_index": 4, "win_probability": 100, "is_won_stage": True, "color": "#10b981"},
            {"name": "Closed Lost", "order_index": 5, "win_probability": 0, "is_lost_stage": True, "color": "#ef4444"},
        ],
    },
    {
        "name": "Enterprise Outbound",
        "description": "Multi-month consultative sales pipeline for Strategic & Tier 1 target accounts",
        "is_default": False,
        "stages": [
            {"name": "Account Research", "order_index": 0, "win_probability": 5, "color": "#64748b"},
            {"name": "Executive Sponsor Meeting", "order_index": 1, "win_probability": 25, "color": "#3b82f6"},
            {"name": "Proof of Concept (POC)", "order_index": 2, "win_probability": 60, "color": "#8b5cf6"},
            {"name": "Procurement & Legal", "order_index": 3, "win_probability": 85, "color": "#f59e0b"},
            {"name": "Closed Won", "order_index": 4, "win_probability": 100, "is_won_stage": True, "color": "#10b981"},
            {"name": "Closed Lost", "order_index": 5, "win_probability": 0, "is_lost_stage": True, "color": "#ef4444"},
        ],
    },
]


class PipelineRepository(BaseRepository[Pipeline]):
    def __init__(self, session: AsyncSession):
        super().__init__(Pipeline, session)

    async def list_by_org(self, organization_id: str) -> Sequence[Pipeline]:
        query = (
            select(Pipeline)
            .options(
                selectinload(Pipeline.stages),
                selectinload(Pipeline.opportunities),
            )
            .where(
                Pipeline.organization_id == organization_id,
                Pipeline.is_active == True,
            )
            .order_by(Pipeline.is_default.desc(), Pipeline.created_at.asc())
        )
        res = await self.session.execute(query)
        return res.scalars().all()

    async def get_default_or_first(self, organization_id: str) -> Optional[Pipeline]:
        query = (
            select(Pipeline)
            .options(selectinload(Pipeline.stages))
            .where(
                Pipeline.organization_id == organization_id,
                Pipeline.is_active == True,
            )
            .order_by(Pipeline.is_default.desc(), Pipeline.created_at.asc())
        )
        res = await self.session.execute(query)
        return res.scalars().first()

    async def seed_default_pipelines_for_org(self, organization_id: str) -> Sequence[Pipeline]:
        """Seeds default pipelines with ordered stages for a newly provisioned tenant."""
        existing = await self.list_by_org(organization_id)
        if existing:
            return existing

        created_pipelines = []
        for tpl in DEFAULT_PIPELINE_TEMPLATES:
            pipe = Pipeline(
                organization_id=organization_id,
                name=tpl["name"],
                description=tpl["description"],
                is_default=tpl["is_default"],
                is_active=True,
            )
            self.session.add(pipe)
            await self.session.flush()

            for st_data in tpl["stages"]:
                stage = PipelineStage(
                    pipeline_id=pipe.id,
                    name=st_data["name"],
                    order_index=st_data["order_index"],
                    win_probability=st_data["win_probability"],
                    is_won_stage=st_data.get("is_won_stage", False),
                    is_lost_stage=st_data.get("is_lost_stage", False),
                    color=st_data["color"],
                )
                self.session.add(stage)
            await self.session.flush()
            created_pipelines.append(pipe)

        return await self.list_by_org(organization_id)


class StageRepository(BaseRepository[PipelineStage]):
    def __init__(self, session: AsyncSession):
        super().__init__(PipelineStage, session)

    async def get_by_id(self, stage_id: str) -> Optional[PipelineStage]:
        query = select(PipelineStage).where(PipelineStage.id == stage_id)
        res = await self.session.execute(query)
        return res.scalar_one_or_none()
