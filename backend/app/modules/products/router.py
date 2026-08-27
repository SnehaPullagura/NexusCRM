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
from app.modules.products.models import BillingType
from app.modules.products.schemas import (
    ProductCreateRequest,
    ProductDetailResponse,
    ProductResponse,
    ProductUpdateRequest,
)
from app.modules.products.service import ProductService
from app.shared.schemas import APIResponse, PaginatedResponse, PaginationParams, SortOrder

router = APIRouter(prefix="/products", tags=["Product Catalog & Pricing"])


def get_product_service(session: AsyncSession = Depends(get_db_session)) -> ProductService:
    return ProductService(session)


@router.post(
    "",
    response_model=APIResponse[ProductResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Add a new product to catalog",
    dependencies=[Depends(require_permission("quote:create"))],
)
async def create_product(
    request_data: ProductCreateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: ProductService = Depends(get_product_service),
):
    product = await service.create_product(request_data, org_id, current_user.id)
    return APIResponse.ok(data=product)


@router.get(
    "",
    response_model=PaginatedResponse[ProductResponse],
    status_code=status.HTTP_200_OK,
    summary="List product catalog with search and category filters",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def list_products(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    sort_by: Optional[str] = Query(default="name"),
    sort_order: SortOrder = Query(default=SortOrder.ASC),
    category: Optional[str] = Query(default=None),
    billing_type: Optional[BillingType] = Query(default=None),
    is_active_only: bool = Query(default=True),
    org_id: str = Depends(get_current_organization_id),
    service: ProductService = Depends(get_product_service),
):
    params = PaginationParams(page=page, page_size=page_size, search=search, sort_by=sort_by, sort_order=sort_order)
    return await service.list_products(
        params=params,
        organization_id=org_id,
        category=category,
        billing_type=billing_type,
        is_active_only=is_active_only,
    )


@router.get(
    "/{id}",
    response_model=APIResponse[ProductDetailResponse],
    status_code=status.HTTP_200_OK,
    summary="Get product details",
    dependencies=[Depends(require_permission("opportunity:read"))],
)
async def get_product(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: ProductService = Depends(get_product_service),
):
    product = await service.get_product(id, org_id)
    return APIResponse.ok(data=product)


@router.put(
    "/{id}",
    response_model=APIResponse[ProductResponse],
    status_code=status.HTTP_200_OK,
    summary="Update product details",
    dependencies=[Depends(require_permission("quote:create"))],
)
async def update_product(
    id: str,
    request_data: ProductUpdateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: ProductService = Depends(get_product_service),
):
    updated = await service.update_product(id, request_data, org_id, current_user.id)
    return APIResponse.ok(data=updated)


@router.delete(
    "/{id}",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Delete product from catalog",
    dependencies=[Depends(require_permission("quote:create"))],
)
async def delete_product(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: ProductService = Depends(get_product_service),
):
    await service.delete_product(id, org_id)
    return APIResponse.ok(data={"message": "Product deleted successfully."})
