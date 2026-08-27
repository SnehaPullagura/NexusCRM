from typing import Optional, Sequence, Tuple
from sqlalchemy import case, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.modules.leads.models import Lead, LeadPriority, LeadSource, LeadStatus
from app.shared.pagination import paginate_query
from app.shared.repository import BaseRepository
from app.shared.schemas import PaginationParams, SortOrder


class LeadRepository(BaseRepository[Lead]):
    def __init__(self, session: AsyncSession):
        super().__init__(Lead, session)

    async def list_leads_filtered(
        self,
        params: PaginationParams,
        organization_id: str,
        status: Optional[LeadStatus] = None,
        source: Optional[LeadSource] = None,
        priority: Optional[LeadPriority] = None,
        assigned_to_id: Optional[str] = None,
    ) -> Tuple[Sequence[Lead], int]:
        """Queries leads with multi-tenant scoping and filters."""
        query = select(Lead).options(
            selectinload(Lead.assigned_to),
            selectinload(Lead.converted_customer),
        )
        query = self._apply_tenant_filter(query, organization_id)

        if status:
            query = query.where(Lead.status == status)
        if source:
            query = query.where(Lead.source == source)
        if priority:
            query = query.where(Lead.priority == priority)
        if assigned_to_id:
            query = query.where(Lead.assigned_to_id == assigned_to_id)

        if params.search:
            s = f"%{params.search.strip()}%"
            query = query.where(
                or_(
                    Lead.first_name.ilike(s),
                    Lead.last_name.ilike(s),
                    Lead.email.ilike(s),
                    Lead.company_name.ilike(s),
                    Lead.job_title.ilike(s),
                    Lead.city.ilike(s),
                )
            )

        if params.sort_by and hasattr(Lead, params.sort_by):
            col = getattr(Lead, params.sort_by)
            if params.sort_order == SortOrder.DESC:
                query = query.order_by(col.desc())
            else:
                query = query.order_by(col.asc())
        else:
            query = query.order_by(Lead.created_at.desc())

        return await paginate_query(self.session, query, params)

    async def get_lead_stats(self, organization_id: str) -> dict:
        """Aggregates lead statistics."""
        query = (
            select(
                func.count(Lead.id).label("total"),
                func.sum(case((Lead.status == LeadStatus.NEW, 1), else_=0)).label("new"),
                func.sum(case((Lead.status == LeadStatus.QUALIFIED, 1), else_=0)).label("qualified"),
                func.sum(case((Lead.status == LeadStatus.CONVERTED, 1), else_=0)).label("converted"),
                func.coalesce(func.avg(Lead.score), 50.0).label("avg_score"),
            )
            .where(Lead.organization_id == organization_id)
        )
        res = await self.session.execute(query)
        row = res.one()

        return {
            "total_leads": row.total or 0,
            "new_leads": int(row.new or 0),
            "qualified_leads": int(row.qualified or 0),
            "converted_leads": int(row.converted or 0),
            "average_score": round(float(row.avg_score or 0.0), 1),
        }
