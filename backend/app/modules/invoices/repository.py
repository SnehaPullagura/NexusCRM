from datetime import datetime, timezone
from typing import Optional, Sequence, Tuple
from sqlalchemy import case, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.modules.invoices.models import Invoice, InvoiceItem, InvoiceStatus
from app.shared.pagination import paginate_query
from app.shared.repository import BaseRepository
from app.shared.schemas import PaginationParams, SortOrder


class InvoiceRepository(BaseRepository[Invoice]):
    def __init__(self, session: AsyncSession):
        super().__init__(Invoice, session)

    async def get_by_id_scoped(self, id: str, organization_id: str) -> Optional[Invoice]:
        query = (
            select(Invoice)
            .options(
                selectinload(Invoice.customer),
                selectinload(Invoice.quote),
                selectinload(Invoice.items).selectinload(InvoiceItem.product),
            )
            .where(Invoice.id == id, Invoice.organization_id == organization_id)
        )
        res = await self.session.execute(query)
        return res.scalar_one_or_none()

    async def generate_next_invoice_number(self, organization_id: str) -> str:
        year = datetime.now(timezone.utc).year
        prefix = f"INV-{year}-"
        query = (
            select(func.count(Invoice.id))
            .where(
                Invoice.organization_id == organization_id,
                Invoice.invoice_number.like(f"{prefix}%"),
            )
        )
        res = await self.session.execute(query)
        count = res.scalar_one() or 0
        return f"{prefix}{count + 1:04d}"

    async def list_invoices_filtered(
        self,
        params: PaginationParams,
        organization_id: str,
        status: Optional[InvoiceStatus] = None,
        customer_id: Optional[str] = None,
        is_overdue_only: bool = False,
    ) -> Tuple[Sequence[Invoice], int]:
        query = select(Invoice).options(
            selectinload(Invoice.customer),
            selectinload(Invoice.quote),
            selectinload(Invoice.items).selectinload(InvoiceItem.product),
        )
        query = self._apply_tenant_filter(query, organization_id)

        now = datetime.now(timezone.utc)

        if status:
            query = query.where(Invoice.status == status)
        if is_overdue_only:
            query = query.where(
                Invoice.due_date < now,
                Invoice.status.in_([InvoiceStatus.SENT, InvoiceStatus.PARTIALLY_PAID, InvoiceStatus.OVERDUE]),
            )
        if customer_id:
            query = query.where(Invoice.customer_id == customer_id)

        if params.search:
            s = f"%{params.search.strip()}%"
            query = query.where(
                or_(
                    Invoice.invoice_number.ilike(s),
                    Invoice.notes.ilike(s),
                )
            )

        if params.sort_by and hasattr(Invoice, params.sort_by):
            col = getattr(Invoice, params.sort_by)
            if params.sort_order == SortOrder.DESC:
                query = query.order_by(col.desc())
            else:
                query = query.order_by(col.asc())
        else:
            query = query.order_by(Invoice.issue_date.desc())

        return await paginate_query(self.session, query, params)

    async def get_invoice_stats(self, organization_id: str) -> dict:
        now = datetime.now(timezone.utc)
        query = (
            select(
                func.count(Invoice.id).label("total_count"),
                func.sum(Invoice.total_amount).label("total_invoiced"),
                func.sum(Invoice.amount_paid).label("total_collected"),
                func.sum(Invoice.amount_due).label("total_outstanding"),
                func.sum(
                    case(
                        (
                            (Invoice.due_date < now) & (Invoice.amount_due > 0),
                            Invoice.amount_due,
                        ),
                        else_=0.0,
                    )
                ).label("overdue_amt"),
                func.sum(case((Invoice.status == InvoiceStatus.PAID, 1), else_=0)).label("paid_count"),
                func.sum(
                    case(
                        (
                            (Invoice.due_date < now) & (Invoice.amount_due > 0),
                            1,
                        ),
                        else_=0,
                    )
                ).label("overdue_count"),
            )
            .where(Invoice.organization_id == organization_id)
        )
        res = await self.session.execute(query)
        row = res.one()

        return {
            "total_invoices": row.total_count or 0,
            "total_invoiced_amount": float(row.total_invoiced or 0.0),
            "total_collected_amount": float(row.total_collected or 0.0),
            "total_outstanding_amount": float(row.total_outstanding or 0.0),
            "overdue_amount": float(row.overdue_amt or 0.0),
            "paid_invoices_count": int(row.paid_count or 0),
            "overdue_invoices_count": int(row.overdue_count or 0),
        }
