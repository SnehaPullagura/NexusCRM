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
from app.modules.quotes.models import QuoteStatus
from app.modules.quotes.schemas import (
    QuoteCreateRequest,
    QuoteDetailResponse,
    QuoteResponse,
    QuoteStatsResponse,
    QuoteStatusUpdateRequest,
)
from app.modules.quotes.service import QuoteService
from app.shared.schemas import APIResponse, PaginatedResponse, PaginationParams, SortOrder

router = APIRouter(prefix="/quotes", tags=["Quotes & Pricing"])


def get_quote_service(session: AsyncSession = Depends(get_db_session)) -> QuoteService:
    return QuoteService(session)


@router.post(
    "",
    response_model=APIResponse[QuoteResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new multi-line item quote with automated calculations",
    dependencies=[Depends(require_permission("quote:create"))],
)
async def create_quote(
    request_data: QuoteCreateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: QuoteService = Depends(get_quote_service),
):
    quote = await service.create_quote(request_data, org_id, current_user.id)
    return APIResponse.ok(data=quote)


@router.get(
    "",
    response_model=PaginatedResponse[QuoteResponse],
    status_code=status.HTTP_200_OK,
    summary="List quotes with status/customer/opportunity filters and search",
    dependencies=[Depends(require_permission("quote:read"))],
)
async def list_quotes(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    sort_by: Optional[str] = Query(default="created_at"),
    sort_order: SortOrder = Query(default=SortOrder.DESC),
    status: Optional[QuoteStatus] = Query(default=None),
    customer_id: Optional[str] = Query(default=None),
    opportunity_id: Optional[str] = Query(default=None),
    org_id: str = Depends(get_current_organization_id),
    service: QuoteService = Depends(get_quote_service),
):
    params = PaginationParams(page=page, page_size=page_size, search=search, sort_by=sort_by, sort_order=sort_order)
    return await service.list_quotes(
        params=params,
        organization_id=org_id,
        status=status,
        customer_id=customer_id,
        opportunity_id=opportunity_id,
    )


@router.get(
    "/stats",
    response_model=APIResponse[QuoteStatsResponse],
    status_code=status.HTTP_200_OK,
    summary="Get quote analytics and accepted revenue totals",
    dependencies=[Depends(require_permission("quote:read"))],
)
async def get_quote_stats(
    org_id: str = Depends(get_current_organization_id),
    service: QuoteService = Depends(get_quote_service),
):
    stats = await service.get_stats(org_id)
    return APIResponse.ok(data=stats)


@router.get(
    "/{id}",
    response_model=APIResponse[QuoteDetailResponse],
    status_code=status.HTTP_200_OK,
    summary="Get quote details and line items",
    dependencies=[Depends(require_permission("quote:read"))],
)
async def get_quote(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: QuoteService = Depends(get_quote_service),
):
    quote = await service.get_quote(id, org_id)
    return APIResponse.ok(data=quote)


@router.patch(
    "/{id}/status",
    response_model=APIResponse[QuoteResponse],
    status_code=status.HTTP_200_OK,
    summary="Update quote lifecycle status (Draft -> Sent -> Accepted -> Rejected)",
    dependencies=[Depends(require_permission("quote:update"))],
)
async def update_quote_status(
    id: str,
    request_data: QuoteStatusUpdateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: QuoteService = Depends(get_quote_service),
):
    updated = await service.update_quote_status(id, request_data, org_id, current_user.id)
    return APIResponse.ok(data=updated)


@router.delete(
    "/{id}",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Delete quote",
    dependencies=[Depends(require_permission("quote:delete"))],
)
async def delete_quote(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: QuoteService = Depends(get_quote_service),
):
    await service.delete_quote(id, org_id)
    return APIResponse.ok(data={"message": "Quote deleted successfully."})
