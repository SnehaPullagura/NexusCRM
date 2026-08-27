from typing import Optional, Sequence, Tuple
from sqlalchemy import case, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.modules.opportunities.models import Opportunity, OpportunityStatus
from app.modules.pipelines.models import Pipeline, PipelineStage
from app.shared.pagination import paginate_query
from app.shared.repository import BaseRepository
from app.shared.schemas import PaginationParams, SortOrder


class OpportunityRepository(BaseRepository[Opportunity]):
    def __init__(self, session: AsyncSession):
        super().__init__(Opportunity, session)

    async def list_opportunities_filtered(
        self,
        params: PaginationParams,
        organization_id: str,
        pipeline_id: Optional[str] = None,
        stage_id: Optional[str] = None,
        status: Optional[OpportunityStatus] = None,
        customer_id: Optional[str] = None,
    ) -> Tuple[Sequence[Opportunity], int]:
        """Queries opportunities with multi-tenant scoping and filters."""
        query = select(Opportunity).options(
            selectinload(Opportunity.customer),
            selectinload(Opportunity.stage),
            selectinload(Opportunity.assigned_to),
        )
        query = self._apply_tenant_filter(query, organization_id)

        if pipeline_id:
            query = query.where(Opportunity.pipeline_id == pipeline_id)
        if stage_id:
            query = query.where(Opportunity.stage_id == stage_id)
        if status:
            query = query.where(Opportunity.status == status)
        if customer_id:
            query = query.where(Opportunity.customer_id == customer_id)

        if params.search:
            s = f"%{params.search.strip()}%"
            query = query.where(
                or_(
                    Opportunity.title.ilike(s),
                    Opportunity.notes.ilike(s),
                )
            )

        if params.sort_by and hasattr(Opportunity, params.sort_by):
            col = getattr(Opportunity, params.sort_by)
            if params.sort_order == SortOrder.DESC:
                query = query.order_by(col.desc())
            else:
                query = query.order_by(col.asc())
        else:
            query = query.order_by(Opportunity.created_at.desc())

        return await paginate_query(self.session, query, params)

    async def get_by_pipeline(self, pipeline_id: str, organization_id: str) -> Sequence[Opportunity]:
        """Fetches all deals for a pipeline to construct Kanban board columns."""
        query = (
            select(Opportunity)
            .options(
                selectinload(Opportunity.customer),
                selectinload(Opportunity.stage),
                selectinload(Opportunity.assigned_to),
            )
            .where(
                Opportunity.pipeline_id == pipeline_id,
                Opportunity.organization_id == organization_id,
            )
            .order_by(Opportunity.created_at.desc())
        )
        res = await self.session.execute(query)
        return res.scalars().all()

    async def get_metrics(self, organization_id: str) -> dict:
        """Calculates aggregated pipeline revenue metrics."""
        query = (
            select(
                func.sum(Opportunity.amount).label("total_val"),
                func.sum(Opportunity.amount * (Opportunity.win_probability / 100.0)).label("weighted_val"),
                func.sum(case((Opportunity.status == OpportunityStatus.OPEN, 1), else_=0)).label("open_count"),
                func.sum(case((Opportunity.status == OpportunityStatus.WON, 1), else_=0)).label("won_count"),
                func.sum(case((Opportunity.status == OpportunityStatus.WON, Opportunity.amount), else_=0.0)).label("won_rev"),
                func.count(Opportunity.id).label("total_count"),
            )
            .where(Opportunity.organization_id == organization_id)
        )
        res = await self.session.execute(query)
        row = res.one()

        total_count = row.total_count or 0
        won_count = int(row.won_count or 0)
        win_rate = round((won_count / total_count * 100.0), 1) if total_count > 0 else 0.0

        return {
            "total_pipeline_value": float(row.total_val or 0.0),
            "weighted_forecast_value": round(float(row.weighted_val or 0.0), 2),
            "total_open_deals": int(row.open_count or 0),
            "won_deals_count": won_count,
            "won_revenue": float(row.won_rev or 0.0),
            "win_rate_percentage": win_rate,
        }
