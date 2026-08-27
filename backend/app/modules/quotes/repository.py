from datetime import datetime, timezone
from typing import Optional, Sequence, Tuple
from sqlalchemy import case, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.modules.quotes.models import Quote, QuoteItem, QuoteStatus
from app.shared.pagination import paginate_query
from app.shared.repository import BaseRepository
from app.shared.schemas import PaginationParams, SortOrder


class QuoteRepository(BaseRepository[Quote]):
    def __init__(self, session: AsyncSession):
        super().__init__(Quote, session)

    async def get_by_id_scoped(self, id: str, organization_id: str) -> Optional[Quote]:
        query = (
            select(Quote)
            .options(
                selectinload(Quote.customer),
                selectinload(Quote.opportunity),
                selectinload(Quote.items).selectinload(QuoteItem.product),
            )
            .where(Quote.id == id, Quote.organization_id == organization_id)
        )
        res = await self.session.execute(query)
        return res.scalar_one_or_none()

    async def generate_next_quote_number(self, organization_id: str) -> str:
        year = datetime.now(timezone.utc).year
        prefix = f"Q-{year}-"
        query = (
            select(func.count(Quote.id))
            .where(
                Quote.organization_id == organization_id,
                Quote.quote_number.like(f"{prefix}%"),
            )
        )
        res = await self.session.execute(query)
        count = res.scalar_one() or 0
        return f"{prefix}{count + 1:04d}"

    async def list_quotes_filtered(
        self,
        params: PaginationParams,
        organization_id: str,
        status: Optional[QuoteStatus] = None,
        customer_id: Optional[str] = None,
        opportunity_id: Optional[str] = None,
    ) -> Tuple[Sequence[Quote], int]:
        query = select(Quote).options(
            selectinload(Quote.customer),
            selectinload(Quote.opportunity),
            selectinload(Quote.items).selectinload(QuoteItem.product),
        )
        query = self._apply_tenant_filter(query, organization_id)

        if status:
            query = query.where(Quote.status == status)
        if customer_id:
            query = query.where(Quote.customer_id == customer_id)
        if opportunity_id:
            query = query.where(Quote.opportunity_id == opportunity_id)

        if params.search:
            s = f"%{params.search.strip()}%"
            query = query.where(
                or_(
                    Quote.quote_number.ilike(s),
                    Quote.title.ilike(s),
                )
            )

        if params.sort_by and hasattr(Quote, params.sort_by):
            col = getattr(Quote, params.sort_by)
            if params.sort_order == SortOrder.DESC:
                query = query.order_by(col.desc())
            else:
                query = query.order_by(col.asc())
        else:
            query = query.order_by(Quote.created_at.desc())

        return await paginate_query(self.session, query, params)

    async def get_quote_stats(self, organization_id: str) -> dict:
        query = (
            select(
                func.count(Quote.id).label("total"),
                func.sum(case((Quote.status == QuoteStatus.DRAFT, 1), else_=0)).label("draft"),
                func.sum(case((Quote.status == QuoteStatus.SENT, 1), else_=0)).label("sent"),
                func.sum(case((Quote.status == QuoteStatus.ACCEPTED, 1), else_=0)).label("accepted"),
                func.sum(case((Quote.status == QuoteStatus.ACCEPTED, Quote.total_amount), else_=0.0)).label("accepted_rev"),
            )
            .where(Quote.organization_id == organization_id)
        )
        res = await self.session.execute(query)
        row = res.one()

        return {
            "total_quotes": row.total or 0,
            "draft_quotes": int(row.draft or 0),
            "sent_quotes": int(row.sent or 0),
            "accepted_quotes": int(row.accepted or 0),
            "accepted_revenue": float(row.accepted_rev or 0.0),
        }
