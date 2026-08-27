from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_current_user,
    get_db_session,
    require_permission,
)
from app.modules.customers.models import CustomerStatus, CustomerTier
from app.modules.customers.schemas import (
    CustomerCreateRequest,
    CustomerDetailResponse,
    CustomerResponse,
    CustomerStatsResponse,
    CustomerUpdateRequest,
)
from app.modules.customers.service import CustomerService
from app.modules.identity.models import User
from app.shared.schemas import APIResponse, PaginatedResponse, PaginationParams, SortOrder

router = APIRouter(prefix="/customers", tags=["Customers & Accounts"])


def get_customer_service(session: AsyncSession = Depends(get_db_session)) -> CustomerService:
    return CustomerService(session)


@router.post(
    "",
    response_model=APIResponse[CustomerResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new customer account",
    dependencies=[Depends(require_permission("customer:create"))],
)
async def create_customer(
    request_data: CustomerCreateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: CustomerService = Depends(get_customer_service),
):
    customer = await service.create_customer(request_data, org_id, current_user.id)
    return APIResponse.ok(data=customer)


@router.get(
    "",
    response_model=PaginatedResponse[CustomerResponse],
    status_code=status.HTTP_200_OK,
    summary="List customer accounts with search, filters, and pagination",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def list_customers(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    sort_by: Optional[str] = Query(default="created_at"),
    sort_order: SortOrder = Query(default=SortOrder.DESC),
    tier: Optional[CustomerTier] = Query(default=None),
    status: Optional[CustomerStatus] = Query(default=None),
    industry: Optional[str] = Query(default=None),
    org_id: str = Depends(get_current_organization_id),
    service: CustomerService = Depends(get_customer_service),
):
    params = PaginationParams(page=page, page_size=page_size, search=search, sort_by=sort_by, sort_order=sort_order)
    return await service.list_customers(params, org_id, tier, status, industry)


@router.get(
    "/stats",
    response_model=APIResponse[CustomerStatsResponse],
    status_code=status.HTTP_200_OK,
    summary="Get customer aggregated metrics and KPIs",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def get_customer_stats(
    org_id: str = Depends(get_current_organization_id),
    service: CustomerService = Depends(get_customer_service),
):
    stats = await service.get_stats(org_id)
    return APIResponse.ok(data=stats)


@router.get(
    "/{id}",
    response_model=APIResponse[CustomerDetailResponse],
    status_code=status.HTTP_200_OK,
    summary="Get detailed Customer 360 profile",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def get_customer(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: CustomerService = Depends(get_customer_service),
):
    customer = await service.get_customer(id, org_id)
    return APIResponse.ok(data=customer)


@router.put(
    "/{id}",
    response_model=APIResponse[CustomerResponse],
    status_code=status.HTTP_200_OK,
    summary="Update customer account details",
    dependencies=[Depends(require_permission("customer:update"))],
)
async def update_customer(
    id: str,
    request_data: CustomerUpdateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: CustomerService = Depends(get_customer_service),
):
    updated = await service.update_customer(id, request_data, org_id, current_user.id)
    return APIResponse.ok(data=updated)


@router.delete(
    "/{id}",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Delete a customer account record",
    dependencies=[Depends(require_permission("customer:delete"))],
)
async def delete_customer(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: CustomerService = Depends(get_customer_service),
):
    await service.delete_customer(id, org_id)
    return APIResponse.ok(data={"message": "Customer deleted successfully."})
