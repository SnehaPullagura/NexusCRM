from typing import Optional, Sequence, Tuple
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.modules.contacts.models import Contact
from app.shared.pagination import paginate_query
from app.shared.repository import BaseRepository
from app.shared.schemas import PaginationParams, SortOrder


class ContactRepository(BaseRepository[Contact]):
    def __init__(self, session: AsyncSession):
        super().__init__(Contact, session)

    async def list_contacts_filtered(
        self,
        params: PaginationParams,
        organization_id: str,
        customer_id: Optional[str] = None,
        is_primary: Optional[bool] = None,
        is_decision_maker: Optional[bool] = None,
    ) -> Tuple[Sequence[Contact], int]:
        """Queries contacts with multi-tenant scoping and search."""
        query = select(Contact).options(
            selectinload(Contact.customer),
            selectinload(Contact.activities),
        )
        query = self._apply_tenant_filter(query, organization_id)

        if customer_id:
            query = query.where(Contact.customer_id == customer_id)
        if is_primary is not None:
            query = query.where(Contact.is_primary == is_primary)
        if is_decision_maker is not None:
            query = query.where(Contact.is_decision_maker == is_decision_maker)

        if params.search:
            s = f"%{params.search.strip()}%"
            query = query.where(
                or_(
                    Contact.first_name.ilike(s),
                    Contact.last_name.ilike(s),
                    Contact.email.ilike(s),
                    Contact.job_title.ilike(s),
                    Contact.department.ilike(s),
                )
            )

        if params.sort_by and hasattr(Contact, params.sort_by):
            col = getattr(Contact, params.sort_by)
            if params.sort_order == SortOrder.DESC:
                query = query.order_by(col.desc())
            else:
                query = query.order_by(col.asc())
        else:
            query = query.order_by(Contact.created_at.desc())

        return await paginate_query(self.session, query, params)

    async def list_by_customer(self, customer_id: str, organization_id: str) -> Sequence[Contact]:
        query = (
            select(Contact)
            .options(selectinload(Contact.customer))
            .where(
                Contact.customer_id == customer_id,
                Contact.organization_id == organization_id,
            )
            .order_by(Contact.is_primary.desc(), Contact.first_name.asc())
        )
        res = await self.session.execute(query)
        return res.scalars().all()
