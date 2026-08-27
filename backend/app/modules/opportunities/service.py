from dataclasses import dataclass
from datetime import datetime, timezone
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException
from app.core.logging import logger
from app.modules.activities.models import Activity, ActivityType
from app.modules.activities.repository import ActivityRepository
from app.modules.opportunities.models import Opportunity, OpportunityStatus
from app.modules.opportunities.repository import OpportunityRepository
from app.modules.opportunities.schemas import (
    KanbanColumnResponse,
    OpportunityCreateRequest,
    OpportunityDetailResponse,
    OpportunityKanbanResponse,
    OpportunityResponse,
    OpportunityTransitionRequest,
    OpportunityUpdateRequest,
    PipelineMetricsResponse,
)
from app.modules.pipelines.repository import PipelineRepository, StageRepository
from app.modules.pipelines.schemas import StageResponse
from app.shared.events import DomainEvent, EventDispatcher
from app.shared.schemas import PaginatedResponse, PaginationParams


@dataclass
class OpportunityCreatedEvent(DomainEvent):
    opportunity_id: str = ""
    title: str = ""
    organization_id: str = ""
    amount: float = 0.0


@dataclass
class OpportunityStageTransitionedEvent(DomainEvent):
    opportunity_id: str = ""
    title: str = ""
    organization_id: str = ""
    old_stage_name: str = ""
    new_stage_name: str = ""
    new_status: str = ""


class OpportunityService:
    """Service managing sales opportunities, Kanban boards, and revenue forecasts."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = OpportunityRepository(session)
        self.pipeline_repo = PipelineRepository(session)
        self.stage_repo = StageRepository(session)
        self.activity_repo = ActivityRepository(session)

    async def create_opportunity(
        self,
        request: OpportunityCreateRequest,
        organization_id: str,
        user_id: str,
    ) -> OpportunityResponse:
        stage = await self.stage_repo.get_by_id(request.stage_id)
        if not stage:
            raise EntityNotFoundException("PipelineStage", request.stage_id)

        probability = request.win_probability if request.win_probability is not None else stage.win_probability

        opp = Opportunity(
            organization_id=organization_id,
            title=request.title.strip(),
            customer_id=request.customer_id,
            pipeline_id=request.pipeline_id,
            stage_id=request.stage_id,
            primary_contact_id=request.primary_contact_id,
            assigned_to_id=request.assigned_to_id or user_id,
            amount=request.amount,
            win_probability=probability,
            expected_close_date=request.expected_close_date,
            status=OpportunityStatus.WON if stage.is_won_stage else (OpportunityStatus.LOST if stage.is_lost_stage else OpportunityStatus.OPEN),
            notes=request.notes,
            created_by_id=user_id,
            updated_by_id=user_id,
        )
        created = await self.repo.create(opp)
        logger.info(f"Opportunity created: {created.title} (${created.amount}) in org {organization_id}")

        EventDispatcher.dispatch_background(
            OpportunityCreatedEvent(
                opportunity_id=created.id,
                title=created.title,
                organization_id=organization_id,
                amount=created.amount,
            )
        )
        return OpportunityResponse.model_validate(created)

    async def get_opportunity(self, opportunity_id: str, organization_id: str) -> OpportunityDetailResponse:
        opp = await self.repo.get_by_id_scoped(opportunity_id, organization_id)
        if not opp:
            raise EntityNotFoundException("Opportunity", opportunity_id)
        return OpportunityDetailResponse.model_validate(opp)

    async def update_opportunity(
        self,
        opportunity_id: str,
        request: OpportunityUpdateRequest,
        organization_id: str,
        user_id: str,
    ) -> OpportunityResponse:
        opp = await self.repo.get_by_id_scoped(opportunity_id, organization_id)
        if not opp:
            raise EntityNotFoundException("Opportunity", opportunity_id)

        update_data = request.model_dump(exclude_unset=True)
        update_data["updated_by_id"] = user_id

        updated = await self.repo.update(opp, update_data)
        logger.info(f"Opportunity updated: {updated.title} ({updated.id})")
        return OpportunityResponse.model_validate(updated)

    async def transition_stage(
        self,
        opportunity_id: str,
        request: OpportunityTransitionRequest,
        organization_id: str,
        user_id: str,
    ) -> OpportunityResponse:
        """Transitions deal to a new stage, updates win probability & status, logs activity."""
        opp = await self.repo.get_by_id_scoped(opportunity_id, organization_id)
        if not opp:
            raise EntityNotFoundException("Opportunity", opportunity_id)

        target_stage = await self.stage_repo.get_by_id(request.stage_id)
        if not target_stage:
            raise EntityNotFoundException("PipelineStage", request.stage_id)

        old_stage_name = opp.stage.name if opp.stage else "Initial"
        opp.stage_id = target_stage.id
        opp.win_probability = target_stage.win_probability
        opp.updated_by_id = user_id

        # Update status if entering terminal won/lost stage
        if target_stage.is_won_stage:
            opp.status = OpportunityStatus.WON
            opp.actual_close_date = datetime.now(timezone.utc)
        elif target_stage.is_lost_stage:
            opp.status = OpportunityStatus.LOST
            opp.actual_close_date = datetime.now(timezone.utc)
            if request.win_loss_reason:
                opp.win_loss_reason = request.win_loss_reason
        else:
            opp.status = OpportunityStatus.OPEN

        await self.session.flush()
        await self.session.refresh(opp)

        # Log polymorphic activity stream touchpoint for stage transition
        activity = Activity(
            organization_id=organization_id,
            activity_type=ActivityType.STATUS_CHANGE,
            title=f"Deal moved to {target_stage.name}",
            description=f"Opportunity '{opp.title}' moved from {old_stage_name} to {target_stage.name} (Win probability: {target_stage.win_probability}%)",
            performed_by_id=user_id,
            customer_id=opp.customer_id,
            contact_id=opp.primary_contact_id,
            opportunity_id=opp.id,
        )
        await self.activity_repo.create(activity)

        EventDispatcher.dispatch_background(
            OpportunityStageTransitionedEvent(
                opportunity_id=opp.id,
                title=opp.title,
                organization_id=organization_id,
                old_stage_name=old_stage_name,
                new_stage_name=target_stage.name,
                new_status=opp.status.value,
            )
        )
        logger.info(f"Opportunity {opp.id} transitioned to stage {target_stage.name} ({opp.status.value})")
        return OpportunityResponse.model_validate(opp)

    async def get_kanban_board(self, pipeline_id: str, organization_id: str) -> OpportunityKanbanResponse:
        """Constructs full Kanban Board structure with column stages, deal cards, and sums."""
        pipe = await self.pipeline_repo.get_by_id_scoped(pipeline_id, organization_id)
        if not pipe:
            raise EntityNotFoundException("Pipeline", pipeline_id)

        all_opps = await self.repo.get_by_pipeline(pipeline_id, organization_id)

        columns = []
        total_val = 0.0
        total_weighted = 0.0

        for stage in pipe.stages:
            stage_opps = [o for o in all_opps if o.stage_id == stage.id]
            col_amount = sum(o.amount for o in stage_opps)
            col_weighted = sum(o.weighted_amount for o in stage_opps)

            total_val += col_amount
            total_weighted += col_weighted

            columns.append(
                KanbanColumnResponse(
                    stage=StageResponse.model_validate(stage),
                    opportunities=[OpportunityResponse.model_validate(o) for o in stage_opps],
                    total_amount=col_amount,
                    weighted_amount=round(col_weighted, 2),
                    count=len(stage_opps),
                )
            )

        return OpportunityKanbanResponse(
            pipeline_id=pipe.id,
            pipeline_name=pipe.name,
            columns=columns,
            total_pipeline_value=total_val,
            total_weighted_value=round(total_weighted, 2),
            total_deals_count=len(all_opps),
        )

    async def list_opportunities(
        self,
        params: PaginationParams,
        organization_id: str,
        pipeline_id: Optional[str] = None,
        stage_id: Optional[str] = None,
        status: Optional[OpportunityStatus] = None,
        customer_id: Optional[str] = None,
    ) -> PaginatedResponse[OpportunityResponse]:
        items, total = await self.repo.list_opportunities_filtered(
            params=params,
            organization_id=organization_id,
            pipeline_id=pipeline_id,
            stage_id=stage_id,
            status=status,
            customer_id=customer_id,
        )
        data = [OpportunityResponse.model_validate(o) for o in items]
        return PaginatedResponse.create(items=data, total=total, params=params)

    async def get_metrics(self, organization_id: str) -> PipelineMetricsResponse:
        metrics = await self.repo.get_metrics(organization_id)
        return PipelineMetricsResponse(**metrics)

    async def delete_opportunity(self, opportunity_id: str, organization_id: str) -> None:
        opp = await self.repo.get_by_id_scoped(opportunity_id, organization_id)
        if not opp:
            raise EntityNotFoundException("Opportunity", opportunity_id)
        await self.repo.delete(opp)
        logger.info(f"Opportunity deleted: {opp.title} ({opp.id})")
