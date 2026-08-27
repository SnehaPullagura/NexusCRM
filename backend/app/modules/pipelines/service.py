from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException
from app.core.logging import logger
from app.modules.pipelines.models import Pipeline, PipelineStage
from app.modules.pipelines.repository import PipelineRepository, StageRepository
from app.modules.pipelines.schemas import (
    PipelineCreateRequest,
    PipelineDetailResponse,
    PipelineResponse,
    StageCreateRequest,
    StageResponse,
)


class PipelineService:
    """Service managing sales revenue pipelines and customizable stages."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.pipeline_repo = PipelineRepository(session)
        self.stage_repo = StageRepository(session)

    async def list_pipelines(self, organization_id: str) -> List[PipelineResponse]:
        """Lists active pipelines for tenant (auto-seeds defaults if empty)."""
        pipelines = await self.pipeline_repo.seed_default_pipelines_for_org(organization_id)
        return [
            PipelineResponse(
                id=p.id,
                organization_id=p.organization_id,
                name=p.name,
                description=p.description,
                is_default=p.is_default,
                is_active=p.is_active,
                created_at=p.created_at,
                stages=[StageResponse.model_validate(s) for s in p.stages],
            )
            for p in pipelines
        ]

    async def get_pipeline(self, pipeline_id: str, organization_id: str) -> PipelineDetailResponse:
        pipe = await self.pipeline_repo.get_by_id_scoped(pipeline_id, organization_id)
        if not pipe:
            raise EntityNotFoundException("Pipeline", pipeline_id)

        total_value = sum(o.amount for o in pipe.opportunities) if pipe.opportunities else 0.0
        weighted_value = sum(o.weighted_amount for o in pipe.opportunities) if pipe.opportunities else 0.0

        return PipelineDetailResponse(
            id=pipe.id,
            organization_id=pipe.organization_id,
            name=pipe.name,
            description=pipe.description,
            is_default=pipe.is_default,
            is_active=pipe.is_active,
            created_at=pipe.created_at,
            stages=[StageResponse.model_validate(s) for s in pipe.stages],
            opportunities_count=len(pipe.opportunities) if pipe.opportunities else 0,
            total_pipeline_value=total_value,
            weighted_pipeline_value=weighted_value,
        )

    async def create_pipeline(
        self,
        request: PipelineCreateRequest,
        organization_id: str,
    ) -> PipelineResponse:
        pipeline = Pipeline(
            organization_id=organization_id,
            name=request.name.strip(),
            description=request.description,
            is_default=request.is_default,
            is_active=True,
        )
        created = await self.pipeline_repo.create(pipeline)

        # Create stages if provided
        stages_data = request.stages or [
            StageCreateRequest(name="Discovery", order_index=0, win_probability=10, color="#64748b"),
            StageCreateRequest(name="Proposal", order_index=1, win_probability=50, color="#6366f1"),
            StageCreateRequest(name="Won", order_index=2, win_probability=100, is_won_stage=True, color="#10b981"),
            StageCreateRequest(name="Lost", order_index=3, win_probability=0, is_lost_stage=True, color="#ef4444"),
        ]

        created_stages = []
        for s in stages_data:
            stage = PipelineStage(
                pipeline_id=created.id,
                name=s.name,
                order_index=s.order_index,
                win_probability=s.win_probability,
                is_won_stage=s.is_won_stage,
                is_lost_stage=s.is_lost_stage,
                color=s.color,
            )
            saved_stage = await self.stage_repo.create(stage)
            created_stages.append(saved_stage)

        logger.info(f"Pipeline created: {created.name} ({created.id}) in org {organization_id}")
        return PipelineResponse(
            id=created.id,
            organization_id=created.organization_id,
            name=created.name,
            description=created.description,
            is_default=created.is_default,
            is_active=created.is_active,
            created_at=created.created_at,
            stages=[StageResponse.model_validate(s) for s in created_stages],
        )

    async def delete_pipeline(self, pipeline_id: str, organization_id: str) -> None:
        pipe = await self.pipeline_repo.get_by_id_scoped(pipeline_id, organization_id)
        if not pipe:
            raise EntityNotFoundException("Pipeline", pipeline_id)
        await self.pipeline_repo.delete(pipe)
        logger.info(f"Pipeline deleted: {pipe.name} ({pipe.id})")
