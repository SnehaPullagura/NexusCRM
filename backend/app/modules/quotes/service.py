from dataclasses import dataclass
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException
from app.core.logging import logger
from app.modules.activities.models import Activity, ActivityType
from app.modules.activities.repository import ActivityRepository
from app.modules.quotes.models import Quote, QuoteItem, QuoteStatus
from app.modules.quotes.repository import QuoteRepository
from app.modules.quotes.schemas import (
    QuoteCreateRequest,
    QuoteDetailResponse,
    QuoteItemCreateRequest,
    QuoteResponse,
    QuoteStatsResponse,
    QuoteStatusUpdateRequest,
    QuoteUpdateRequest,
)
from app.shared.events import DomainEvent, EventDispatcher
from app.shared.schemas import PaginatedResponse, PaginationParams


@dataclass
class QuoteCreatedEvent(DomainEvent):
    quote_id: str = ""
    quote_number: str = ""
    organization_id: str = ""
    total_amount: float = 0.0


@dataclass
class QuoteAcceptedEvent(DomainEvent):
    quote_id: str = ""
    quote_number: str = ""
    organization_id: str = ""
    total_amount: float = 0.0


class QuoteService:
    """Service managing sales CPQ quotes, automatic calculations, and status approvals."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = QuoteRepository(session)
        self.activity_repo = ActivityRepository(session)

    def _compute_totals(
        self,
        items_data: List[QuoteItemCreateRequest],
        discount_percentage: float,
        tax_percentage: float,
    ) -> tuple[float, float, float, float, List[dict]]:
        """Calculates line items totals, subtotal, discount amount, tax, and final quote total."""
        calculated_items = []
        subtotal = 0.0

        for item in items_data:
            line_base = item.quantity * item.unit_price
            line_disc = line_base * (item.discount_percentage / 100.0)
            line_total = line_base - line_disc
            subtotal += line_total

            calculated_items.append(
                {
                    "product_id": item.product_id,
                    "description": item.description,
                    "quantity": item.quantity,
                    "unit_price": item.unit_price,
                    "discount_percentage": item.discount_percentage,
                    "total_price": round(line_total, 2),
                }
            )

        discount_amount = subtotal * (discount_percentage / 100.0)
        taxable_amount = subtotal - discount_amount
        tax_amount = taxable_amount * (tax_percentage / 100.0)
        total_amount = taxable_amount + tax_amount

        return (
            round(subtotal, 2),
            round(discount_amount, 2),
            round(tax_amount, 2),
            round(total_amount, 2),
            calculated_items,
        )

    async def create_quote(
        self,
        request: QuoteCreateRequest,
        organization_id: str,
        user_id: str,
    ) -> QuoteResponse:
        quote_num = await self.repo.generate_next_quote_number(organization_id)
        subtotal, disc_amt, tax_amt, total_amt, items_calc = self._compute_totals(
            request.items,
            request.discount_percentage,
            request.tax_percentage,
        )

        quote = Quote(
            organization_id=organization_id,
            quote_number=quote_num,
            title=request.title.strip(),
            customer_id=request.customer_id,
            opportunity_id=request.opportunity_id,
            status=QuoteStatus.DRAFT,
            subtotal=subtotal,
            discount_percentage=request.discount_percentage,
            discount_amount=disc_amt,
            tax_percentage=request.tax_percentage,
            tax_amount=tax_amt,
            total_amount=total_amt,
            valid_until=request.valid_until,
            terms_and_conditions=request.terms_and_conditions,
            notes=request.notes,
            created_by_id=user_id,
            updated_by_id=user_id,
        )

        for item_data in items_calc:
            item = QuoteItem(
                product_id=item_data["product_id"],
                description=item_data["description"],
                quantity=item_data["quantity"],
                unit_price=item_data["unit_price"],
                discount_percentage=item_data["discount_percentage"],
                total_price=item_data["total_price"],
            )
            quote.items.append(item)

        created = await self.repo.create(quote)
        logger.info(f"Quote created: {created.quote_number} - {created.title} (${created.total_amount})")

        # Log Activity touchpoint
        activity = Activity(
            organization_id=organization_id,
            activity_type=ActivityType.NOTE,
            title=f"Created Quote {created.quote_number}",
            description=f"Generated quote '{created.title}' for total amount ${created.total_amount:,.2f}",
            performed_by_id=user_id,
            customer_id=created.customer_id,
            opportunity_id=created.opportunity_id,
        )
        await self.activity_repo.create(activity)

        EventDispatcher.dispatch_background(
            QuoteCreatedEvent(
                quote_id=created.id,
                quote_number=created.quote_number,
                organization_id=organization_id,
                total_amount=created.total_amount,
            )
        )
        full_quote = await self.repo.get_by_id_scoped(created.id, organization_id)
        return QuoteResponse.model_validate(full_quote)

    async def get_quote(self, quote_id: str, organization_id: str) -> QuoteDetailResponse:
        quote = await self.repo.get_by_id_scoped(quote_id, organization_id)
        if not quote:
            raise EntityNotFoundException("Quote", quote_id)
        return QuoteDetailResponse.model_validate(quote)

    async def update_quote_status(
        self,
        quote_id: str,
        request: QuoteStatusUpdateRequest,
        organization_id: str,
        user_id: str,
    ) -> QuoteResponse:
        quote = await self.repo.get_by_id_scoped(quote_id, organization_id)
        if not quote:
            raise EntityNotFoundException("Quote", quote_id)

        quote.status = request.status
        quote.updated_by_id = user_id
        await self.session.flush()

        # Log status touchpoint
        activity = Activity(
            organization_id=organization_id,
            activity_type=ActivityType.STATUS_CHANGE,
            title=f"Quote {quote.quote_number} Marked as {quote.status.value}",
            description=f"Quote '{quote.title}' status changed to {quote.status.value}",
            performed_by_id=user_id,
            customer_id=quote.customer_id,
            opportunity_id=quote.opportunity_id,
        )
        await self.activity_repo.create(activity)

        if request.status == QuoteStatus.ACCEPTED:
            EventDispatcher.dispatch_background(
                QuoteAcceptedEvent(
                    quote_id=quote.id,
                    quote_number=quote.quote_number,
                    organization_id=organization_id,
                    total_amount=quote.total_amount,
                )
            )

        logger.info(f"Quote {quote.quote_number} updated to {quote.status.value}")
        full_quote = await self.repo.get_by_id_scoped(quote.id, organization_id)
        return QuoteResponse.model_validate(full_quote)

    async def list_quotes(
        self,
        params: PaginationParams,
        organization_id: str,
        status: Optional[QuoteStatus] = None,
        customer_id: Optional[str] = None,
        opportunity_id: Optional[str] = None,
    ) -> PaginatedResponse[QuoteResponse]:
        items, total = await self.repo.list_quotes_filtered(
            params=params,
            organization_id=organization_id,
            status=status,
            customer_id=customer_id,
            opportunity_id=opportunity_id,
        )
        data = [QuoteResponse.model_validate(q) for q in items]
        return PaginatedResponse.create(items=data, total=total, params=params)

    async def get_stats(self, organization_id: str) -> QuoteStatsResponse:
        stats = await self.repo.get_quote_stats(organization_id)
        return QuoteStatsResponse(**stats)

    async def delete_quote(self, quote_id: str, organization_id: str) -> None:
        quote = await self.repo.get_by_id_scoped(quote_id, organization_id)
        if not quote:
            raise EntityNotFoundException("Quote", quote_id)
        await self.repo.delete(quote)
        logger.info(f"Quote deleted: {quote.quote_number} ({quote.id})")
