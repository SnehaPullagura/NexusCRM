from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.core.logging import logger
from app.modules.activities.models import Activity, ActivityType
from app.modules.activities.repository import ActivityRepository
from app.modules.invoices.models import Invoice, InvoiceItem, InvoiceStatus
from app.modules.invoices.repository import InvoiceRepository
from app.modules.invoices.schemas import (
    InvoiceCreateRequest,
    InvoiceDetailResponse,
    InvoicePaymentRequest,
    InvoiceResponse,
    InvoiceStatsResponse,
)
from app.modules.quotes.models import QuoteStatus
from app.modules.quotes.repository import QuoteRepository
from app.shared.events import DomainEvent, EventDispatcher
from app.shared.schemas import PaginatedResponse, PaginationParams


@dataclass
class InvoiceCreatedEvent(DomainEvent):
    invoice_id: str = ""
    invoice_number: str = ""
    organization_id: str = ""
    total_amount: float = 0.0


@dataclass
class InvoicePaymentReceivedEvent(DomainEvent):
    invoice_id: str = ""
    invoice_number: str = ""
    organization_id: str = ""
    amount_paid: float = 0.0
    status: str = ""


class InvoiceService:
    """Service managing customer invoices, billing line items, and payment recordings."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = InvoiceRepository(session)
        self.quote_repo = QuoteRepository(session)
        self.activity_repo = ActivityRepository(session)

    async def create_invoice(
        self,
        request: InvoiceCreateRequest,
        organization_id: str,
        user_id: str,
    ) -> InvoiceResponse:
        inv_num = await self.repo.generate_next_invoice_number(organization_id)

        subtotal = sum(i.quantity * i.unit_price for i in request.items)
        total_amount = subtotal - request.discount_amount + request.tax_amount

        invoice = Invoice(
            organization_id=organization_id,
            invoice_number=inv_num,
            customer_id=request.customer_id,
            quote_id=request.quote_id,
            opportunity_id=request.opportunity_id,
            status=InvoiceStatus.SENT,
            subtotal=round(subtotal, 2),
            discount_amount=round(request.discount_amount, 2),
            tax_amount=round(request.tax_amount, 2),
            total_amount=round(total_amount, 2),
            amount_paid=0.0,
            amount_due=round(total_amount, 2),
            issue_date=datetime.now(timezone.utc),
            due_date=request.due_date,
            notes=request.notes,
            created_by_id=user_id,
            updated_by_id=user_id,
        )

        for item_data in request.items:
            line_tot = item_data.quantity * item_data.unit_price
            item = InvoiceItem(
                product_id=item_data.product_id,
                description=item_data.description,
                quantity=item_data.quantity,
                unit_price=item_data.unit_price,
                total_price=round(line_tot, 2),
            )
            invoice.items.append(item)

        created = await self.repo.create(invoice)
        logger.info(f"Invoice generated: {created.invoice_number} (${created.total_amount})")

        # Activity touchpoint
        activity = Activity(
            organization_id=organization_id,
            activity_type=ActivityType.NOTE,
            title=f"Issued Invoice {created.invoice_number}",
            description=f"Generated invoice for ${created.total_amount:,.2f} (Due: {created.due_date})",
            performed_by_id=user_id,
            customer_id=created.customer_id,
            opportunity_id=created.opportunity_id,
        )
        await self.activity_repo.create(activity)

        EventDispatcher.dispatch_background(
            InvoiceCreatedEvent(
                invoice_id=created.id,
                invoice_number=created.invoice_number,
                organization_id=organization_id,
                total_amount=created.total_amount,
            )
        )
        full_inv = await self.repo.get_by_id_scoped(created.id, organization_id)
        return InvoiceResponse.model_validate(full_inv)

    async def create_from_quote(
        self,
        quote_id: str,
        organization_id: str,
        user_id: str,
    ) -> InvoiceResponse:
        """1-Click generation of Invoice from Accepted Quote."""
        quote = await self.quote_repo.get_by_id_scoped(quote_id, organization_id)
        if not quote:
            raise EntityNotFoundException("Quote", quote_id)

        inv_num = await self.repo.generate_next_invoice_number(organization_id)

        invoice = Invoice(
            organization_id=organization_id,
            invoice_number=inv_num,
            customer_id=quote.customer_id,
            quote_id=quote.id,
            opportunity_id=quote.opportunity_id,
            status=InvoiceStatus.SENT,
            subtotal=quote.subtotal,
            discount_amount=quote.discount_amount,
            tax_amount=quote.tax_amount,
            total_amount=quote.total_amount,
            amount_paid=0.0,
            amount_due=quote.total_amount,
            issue_date=datetime.now(timezone.utc),
            due_date=quote.valid_until,
            notes=f"Generated from Accepted Quote {quote.quote_number}.",
            created_by_id=user_id,
            updated_by_id=user_id,
        )

        for q_item in quote.items:
            inv_item = InvoiceItem(
                product_id=q_item.product_id,
                description=q_item.description,
                quantity=q_item.quantity,
                unit_price=q_item.unit_price,
                total_price=q_item.total_price,
            )
            invoice.items.append(inv_item)

        created = await self.repo.create(invoice)
        logger.info(f"Invoice {created.invoice_number} created from Quote {quote.quote_number}")

        activity = Activity(
            organization_id=organization_id,
            activity_type=ActivityType.NOTE,
            title=f"Issued Invoice {created.invoice_number} from Quote {quote.quote_number}",
            description=f"Invoice generated for ${created.total_amount:,.2f}",
            performed_by_id=user_id,
            customer_id=created.customer_id,
            opportunity_id=created.opportunity_id,
        )
        await self.activity_repo.create(activity)

        full_inv = await self.repo.get_by_id_scoped(created.id, organization_id)
        return InvoiceResponse.model_validate(full_inv)

    async def record_payment(
        self,
        invoice_id: str,
        request: InvoicePaymentRequest,
        organization_id: str,
        user_id: str,
    ) -> InvoiceResponse:
        """Records customer payment against an open invoice."""
        invoice = await self.repo.get_by_id_scoped(invoice_id, organization_id)
        if not invoice:
            raise EntityNotFoundException("Invoice", invoice_id)

        if invoice.amount_due <= 0:
            raise ValidationException("Invoice is already fully paid.")

        invoice.amount_paid = round(invoice.amount_paid + request.amount, 2)
        invoice.amount_due = round(max(0.0, invoice.total_amount - invoice.amount_paid), 2)
        invoice.updated_by_id = user_id

        if invoice.amount_due == 0:
            invoice.status = InvoiceStatus.PAID
            invoice.paid_at = request.payment_date or datetime.now(timezone.utc)
        else:
            invoice.status = InvoiceStatus.PARTIALLY_PAID

        await self.session.flush()
        logger.info(f"Payment of ${request.amount} recorded for Invoice {invoice.invoice_number}")

        # Activity touchpoint
        activity = Activity(
            organization_id=organization_id,
            activity_type=ActivityType.NOTE,
            title=f"Payment Received: ${request.amount:,.2f} on {invoice.invoice_number}",
            description=f"Payment reference: {request.payment_reference or 'N/A'}. Remaining balance: ${invoice.amount_due:,.2f}",
            performed_by_id=user_id,
            customer_id=invoice.customer_id,
            opportunity_id=invoice.opportunity_id,
        )
        await self.activity_repo.create(activity)

        EventDispatcher.dispatch_background(
            InvoicePaymentReceivedEvent(
                invoice_id=invoice.id,
                invoice_number=invoice.invoice_number,
                organization_id=organization_id,
                amount_paid=request.amount,
                status=invoice.status.value,
            )
        )

        full_inv = await self.repo.get_by_id_scoped(invoice.id, organization_id)
        return InvoiceResponse.model_validate(full_inv)

    async def get_invoice(self, invoice_id: str, organization_id: str) -> InvoiceDetailResponse:
        invoice = await self.repo.get_by_id_scoped(invoice_id, organization_id)
        if not invoice:
            raise EntityNotFoundException("Invoice", invoice_id)
        return InvoiceDetailResponse.model_validate(invoice)

    async def list_invoices(
        self,
        params: PaginationParams,
        organization_id: str,
        status: Optional[InvoiceStatus] = None,
        customer_id: Optional[str] = None,
        is_overdue_only: bool = False,
    ) -> PaginatedResponse[InvoiceResponse]:
        items, total = await self.repo.list_invoices_filtered(
            params=params,
            organization_id=organization_id,
            status=status,
            customer_id=customer_id,
            is_overdue_only=is_overdue_only,
        )
        data = [InvoiceResponse.model_validate(i) for i in items]
        return PaginatedResponse.create(items=data, total=total, params=params)

    async def get_stats(self, organization_id: str) -> InvoiceStatsResponse:
        stats = await self.repo.get_invoice_stats(organization_id)
        return InvoiceStatsResponse(**stats)

    async def delete_invoice(self, invoice_id: str, organization_id: str) -> None:
        invoice = await self.repo.get_by_id_scoped(invoice_id, organization_id)
        if not invoice:
            raise EntityNotFoundException("Invoice", invoice_id)
        await self.repo.delete(invoice)
        logger.info(f"Invoice deleted: {invoice.invoice_number} ({invoice.id})")
