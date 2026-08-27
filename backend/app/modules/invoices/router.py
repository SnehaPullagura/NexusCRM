from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_current_user,
    get_db_session,
    require_permission,
)
from app.modules.identity.models import User
from app.modules.invoices.models import InvoiceStatus
from app.modules.invoices.schemas import (
    InvoiceCreateRequest,
    InvoiceDetailResponse,
    InvoicePaymentRequest,
    InvoiceResponse,
    InvoiceStatsResponse,
)
from app.modules.invoices.service import InvoiceService
from app.shared.schemas import APIResponse, PaginatedResponse, PaginationParams, SortOrder

router = APIRouter(prefix="/invoices", tags=["Invoices & Billing"])


def get_invoice_service(session: AsyncSession = Depends(get_db_session)) -> InvoiceService:
    return InvoiceService(session)


@router.post(
    "",
    response_model=APIResponse[InvoiceResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a customer invoice directly",
    dependencies=[Depends(require_permission("invoice:create"))],
)
async def create_invoice(
    request_data: InvoiceCreateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: InvoiceService = Depends(get_invoice_service),
):
    invoice = await service.create_invoice(request_data, org_id, current_user.id)
    return APIResponse.ok(data=invoice)


@router.post(
    "/from-quote/{quote_id}",
    response_model=APIResponse[InvoiceResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Generate customer invoice from an accepted quote",
    dependencies=[Depends(require_permission("invoice:create"))],
)
async def create_invoice_from_quote(
    quote_id: str,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: InvoiceService = Depends(get_invoice_service),
):
    invoice = await service.create_from_quote(quote_id, org_id, current_user.id)
    return APIResponse.ok(data=invoice)


@router.get(
    "",
    response_model=PaginatedResponse[InvoiceResponse],
    status_code=status.HTTP_200_OK,
    summary="List customer invoices with filters for status, customer, and overdue",
    dependencies=[Depends(require_permission("invoice:read"))],
)
async def list_invoices(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    sort_by: Optional[str] = Query(default="issue_date"),
    sort_order: SortOrder = Query(default=SortOrder.DESC),
    status: Optional[InvoiceStatus] = Query(default=None),
    customer_id: Optional[str] = Query(default=None),
    is_overdue_only: bool = Query(default=False),
    org_id: str = Depends(get_current_organization_id),
    service: InvoiceService = Depends(get_invoice_service),
):
    params = PaginationParams(page=page, page_size=page_size, search=search, sort_by=sort_by, sort_order=sort_order)
    return await service.list_invoices(
        params=params,
        organization_id=org_id,
        status=status,
        customer_id=customer_id,
        is_overdue_only=is_overdue_only,
    )


@router.get(
    "/stats",
    response_model=APIResponse[InvoiceStatsResponse],
    status_code=status.HTTP_200_OK,
    summary="Get billing and revenue collection statistics",
    dependencies=[Depends(require_permission("invoice:read"))],
)
async def get_invoice_stats(
    org_id: str = Depends(get_current_organization_id),
    service: InvoiceService = Depends(get_invoice_service),
):
    stats = await service.get_stats(org_id)
    return APIResponse.ok(data=stats)


@router.get(
    "/{id}",
    response_model=APIResponse[InvoiceDetailResponse],
    status_code=status.HTTP_200_OK,
    summary="Get invoice details and line items",
    dependencies=[Depends(require_permission("invoice:read"))],
)
async def get_invoice(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: InvoiceService = Depends(get_invoice_service),
):
    invoice = await service.get_invoice(id, org_id)
    return APIResponse.ok(data=invoice)


@router.post(
    "/{id}/payments",
    response_model=APIResponse[InvoiceResponse],
    status_code=status.HTTP_200_OK,
    summary="Record customer payment against an invoice",
    dependencies=[Depends(require_permission("invoice:pay"))],
)
async def record_payment(
    id: str,
    request_data: InvoicePaymentRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: InvoiceService = Depends(get_invoice_service),
):
    updated = await service.record_payment(id, request_data, org_id, current_user.id)
    return APIResponse.ok(data=updated)


@router.delete(
    "/{id}",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Delete invoice",
    dependencies=[Depends(require_permission("invoice:delete"))],
)
async def delete_invoice(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: InvoiceService = Depends(get_invoice_service),
):
    await service.delete_invoice(id, org_id)
    return APIResponse.ok(data={"message": "Invoice deleted successfully."})
