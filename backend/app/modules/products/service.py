from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException
from app.core.logging import logger
from app.modules.products.models import BillingType, Product
from app.modules.products.repository import ProductRepository
from app.modules.products.schemas import (
    ProductCreateRequest,
    ProductDetailResponse,
    ProductResponse,
    ProductUpdateRequest,
)
from app.shared.schemas import PaginatedResponse, PaginationParams


class ProductService:
    """Service managing product SKUs, pricing models, and catalog seeder."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = ProductRepository(session)

    async def list_products(
        self,
        params: PaginationParams,
        organization_id: str,
        category: Optional[str] = None,
        billing_type: Optional[BillingType] = None,
        is_active_only: bool = True,
    ) -> PaginatedResponse[ProductResponse]:
        await self.repo.seed_default_products_for_org(organization_id)
        items, total = await self.repo.list_products_filtered(
            params=params,
            organization_id=organization_id,
            category=category,
            billing_type=billing_type,
            is_active_only=is_active_only,
        )
        data = [ProductResponse.model_validate(p) for p in items]
        return PaginatedResponse.create(items=data, total=total, params=params)

    async def get_product(self, product_id: str, organization_id: str) -> ProductDetailResponse:
        product = await self.repo.get_by_id_scoped(product_id, organization_id)
        if not product:
            raise EntityNotFoundException("Product", product_id)
        return ProductDetailResponse.model_validate(product)

    async def create_product(
        self,
        request: ProductCreateRequest,
        organization_id: str,
        user_id: str,
    ) -> ProductResponse:
        product = Product(
            organization_id=organization_id,
            name=request.name.strip(),
            sku=request.sku.strip(),
            description=request.description,
            unit_price=request.unit_price,
            billing_type=request.billing_type,
            currency=request.currency,
            category=request.category.strip(),
            is_active=True,
            created_by_id=user_id,
            updated_by_id=user_id,
        )
        created = await self.repo.create(product)
        logger.info(f"Product created: {created.name} ({created.sku})")
        return ProductResponse.model_validate(created)

    async def update_product(
        self,
        product_id: str,
        request: ProductUpdateRequest,
        organization_id: str,
        user_id: str,
    ) -> ProductResponse:
        product = await self.repo.get_by_id_scoped(product_id, organization_id)
        if not product:
            raise EntityNotFoundException("Product", product_id)

        update_data = request.model_dump(exclude_unset=True)
        update_data["updated_by_id"] = user_id

        updated = await self.repo.update(product, update_data)
        logger.info(f"Product updated: {updated.name} ({updated.id})")
        return ProductResponse.model_validate(updated)

    async def delete_product(self, product_id: str, organization_id: str) -> None:
        product = await self.repo.get_by_id_scoped(product_id, organization_id)
        if not product:
            raise EntityNotFoundException("Product", product_id)
        await self.repo.delete(product)
        logger.info(f"Product deleted: {product.name} ({product.id})")
