from typing import Optional, Sequence, Tuple
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.modules.activities.models import Activity, ActivityType
from app.shared.pagination import paginate_query
from app.shared.repository import BaseRepository
from app.shared.schemas import PaginationParams, SortOrder


class ActivityRepository(BaseRepository[Activity]):
    def __init__(self, session: AsyncSession):
        super().__init__(Activity, session)

    async def list_activities_filtered(
        self,
        params: PaginationParams,
        organization_id: str,
        activity_type: Optional[ActivityType] = None,
        customer_id: Optional[str] = None,
        contact_id: Optional[str] = None,
        performed_by_id: Optional[str] = None,
    ) -> Tuple[Sequence[Activity], int]:
        """Queries activities with multi-tenant scoping and optional filters."""
        query = select(Activity).options(
            selectinload(Activity.performed_by),
            selectinload(Activity.customer),
            selectinload(Activity.contact),
        )
        query = self._apply_tenant_filter(query, organization_id)

        if activity_type:
            query = query.where(Activity.activity_type == activity_type)
        if customer_id:
            query = query.where(Activity.customer_id == customer_id)
        if contact_id:
            query = query.where(Activity.contact_id == contact_id)
        if performed_by_id:
            query = query.where(Activity.performed_by_id == performed_by_id)

        if params.search:
            s = f"%{params.search.strip()}%"
            query = query.where(
                or_(
                    Activity.title.ilike(s),
                    Activity.description.ilike(s),
                )
            )

        # Default ordering: most recent interaction first
        if params.sort_by and hasattr(Activity, params.sort_by):
            col = getattr(Activity, params.sort_by)
            if params.sort_order == SortOrder.ASC:
                query = query.order_by(col.asc())
            else:
                query = query.order_by(col.desc())
        else:
            query = query.order_by(Activity.performed_at.desc())

        return await paginate_query(self.session, query, params)

    async def get_customer_timeline(
        self,
        customer_id: str,
        organization_id: str,
        limit: int = 50,
    ) -> Sequence[Activity]:
        """Fetches chronological activity timeline for a customer 360 profile."""
        query = (
            select(Activity)
            .options(
                selectinload(Activity.performed_by),
                selectinload(Activity.contact),
            )
            .where(
                Activity.customer_id == customer_id,
                Activity.organization_id == organization_id,
            )
            .order_by(Activity.performed_at.desc())
            .limit(limit)
        )
        res = await self.session.execute(query)
        return res.scalars().all()
