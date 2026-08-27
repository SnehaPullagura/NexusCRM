from typing import Optional, Sequence, Tuple
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.products.models import BillingType, Product
from app.shared.pagination import paginate_query
from app.shared.repository import BaseRepository
from app.shared.schemas import PaginationParams, SortOrder

DEFAULT_PRODUCT_CATALOG = [
    {
        "name": "NexusCRM Enterprise Platform Core",
        "sku": "NEXUS-ENT-CORE",
        "description": "Base enterprise SaaS tenant license with multi-org RBAC and unlimited API endpoints",
        "unit_price": 24000.0,
        "billing_type": BillingType.RECURRING_ANNUAL,
        "category": "Platform",
    },
    {
        "name": "Professional User Seat License",
        "sku": "NEXUS-SEAT-PRO",
        "description": "Full-access CRM user seat with Sales Kanban, Lead Conversion, and Email integration",
        "unit_price": 1200.0,
        "billing_type": BillingType.RECURRING_ANNUAL,
        "category": "Licenses",
    },
    {
        "name": "AI Decision Support & Predictive ML Hub",
        "sku": "NEXUS-AI-HUB",
        "description": "Machine learning lead scoring, K-Means clustering, and automated next-best action models",
        "unit_price": 12000.0,
        "billing_type": BillingType.RECURRING_ANNUAL,
        "category": "AI Add-on",
    },
    {
        "name": "Enterprise Implementation & Data Migration",
        "sku": "NEXUS-SVC-IMPL",
        "description": "Turnkey onboarding, legacy CRM data pipeline migration, and SSO SAML/OAuth integration",
        "unit_price": 15000.0,
        "billing_type": BillingType.ONE_TIME,
        "category": "Professional Services",
    },
    {
        "name": "24/7 Dedicated Support & SLA Package",
        "sku": "NEXUS-SLA-PREM",
        "description": "15-minute SLA response time, designated technical account manager, and executive reviews",
        "unit_price": 6000.0,
        "billing_type": BillingType.RECURRING_ANNUAL,
        "category": "Support",
    },
]


class ProductRepository(BaseRepository[Product]):
    def __init__(self, session: AsyncSession):
        super().__init__(Product, session)

    async def list_products_filtered(
        self,
        params: PaginationParams,
        organization_id: str,
        category: Optional[str] = None,
        billing_type: Optional[BillingType] = None,
        is_active_only: bool = True,
    ) -> Tuple[Sequence[Product], int]:
        query = select(Product)
        query = self._apply_tenant_filter(query, organization_id)

        if is_active_only:
            query = query.where(Product.is_active == True)
        if category:
            query = query.where(Product.category == category)
        if billing_type:
            query = query.where(Product.billing_type == billing_type)

        if params.search:
            s = f"%{params.search.strip()}%"
            query = query.where(
                or_(
                    Product.name.ilike(s),
                    Product.sku.ilike(s),
                    Product.description.ilike(s),
                )
            )

        if params.sort_by and hasattr(Product, params.sort_by):
            col = getattr(Product, params.sort_by)
            if params.sort_order == SortOrder.DESC:
                query = query.order_by(col.desc())
            else:
                query = query.order_by(col.asc())
        else:
            query = query.order_by(Product.name.asc())

        return await paginate_query(self.session, query, params)

    async def seed_default_products_for_org(self, organization_id: str) -> None:
        """Auto-seeds standard enterprise products if catalog is empty."""
        query = select(Product).where(Product.organization_id == organization_id)
        res = await self.session.execute(query)
        existing = res.scalars().first()
        if existing:
            return

        for p in DEFAULT_PRODUCT_CATALOG:
            product = Product(
                organization_id=organization_id,
                name=p["name"],
                sku=p["sku"],
                description=p["description"],
                unit_price=p["unit_price"],
                billing_type=p["billing_type"],
                category=p["category"],
                currency="USD",
                is_active=True,
            )
            self.session.add(product)
        await self.session.flush()
