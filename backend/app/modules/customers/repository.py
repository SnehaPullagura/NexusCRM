from typing import Optional, Sequence, Tuple
from sqlalchemy import case, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.modules.customers.models import Customer, CustomerStatus, CustomerTier
from app.shared.pagination import paginate_query
from app.shared.repository import BaseRepository
from app.shared.schemas import PaginationParams, SortOrder


class CustomerRepository(BaseRepository[Customer]):
    def __init__(self, session: AsyncSession):
        super().__init__(Customer, session)

    async def list_customers_filtered(
        self,
        params: PaginationParams,
        organization_id: str,
        tier: Optional[CustomerTier] = None,
        status: Optional[CustomerStatus] = None,
        industry: Optional[str] = None,
    ) -> Tuple[Sequence[Customer], int]:
        """Queries customers with multi-tenant scoping, search filters, and sorting."""
        query = select(Customer).options(
            selectinload(Customer.contacts),
            selectinload(Customer.activities),
        )
        query = self._apply_tenant_filter(query, organization_id)

        # Filters
        if tier:
            query = query.where(Customer.tier == tier)
        if status:
            query = query.where(Customer.status == status)
        if industry:
            query = query.where(Customer.industry.ilike(f"%{industry}%"))

        # Search across name, email, city, industry, tags
        if params.search:
            s = f"%{params.search.strip()}%"
            query = query.where(
                or_(
                    Customer.name.ilike(s),
                    Customer.email.ilike(s),
                    Customer.city.ilike(s),
                    Customer.industry.ilike(s),
                    Customer.tags.ilike(s),
                )
            )

        # Sorting
        if params.sort_by and hasattr(Customer, params.sort_by):
            col = getattr(Customer, params.sort_by)
            if params.sort_order == SortOrder.DESC:
                query = query.order_by(col.desc())
            else:
                query = query.order_by(col.asc())
        else:
            query = query.order_by(Customer.created_at.desc())

        return await paginate_query(self.session, query, params)

    async def get_customer_stats(self, organization_id: str) -> dict:
        """Aggregates customer KPIs for executive dashboard & revenue metrics."""
        query = (
            select(
                func.count(Customer.id).label("total"),
                func.sum(
                    case((Customer.status == CustomerStatus.ACTIVE_CUSTOMER, 1), else_=0)
                ).label("active"),
                func.sum(
                    case((Customer.status == CustomerStatus.CHURN_RISK, 1), else_=0)
                ).label("churn_risk"),
                func.coalesce(func.sum(Customer.annual_revenue), 0.0).label("total_rev"),
                func.coalesce(func.avg(Customer.health_score), 75.0).label("avg_health"),
            )
            .where(Customer.organization_id == organization_id)
        )
        res = await self.session.execute(query)
        row = res.one()

        return {
            "total_customers": row.total or 0,
            "active_customers": int(row.active or 0),
            "churn_risk_customers": int(row.churn_risk or 0),
            "total_annual_revenue": float(row.total_rev or 0.0),
            "average_health_score": round(float(row.avg_health or 0.0), 1),
        }
