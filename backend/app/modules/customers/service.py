from dataclasses import dataclass
from typing import Optional, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException
from app.core.logging import logger
from app.modules.customers.models import Customer, CustomerStatus, CustomerTier
from app.modules.customers.repository import CustomerRepository
from app.modules.customers.schemas import (
    CustomerCreateRequest,
    CustomerDetailResponse,
    CustomerResponse,
    CustomerStatsResponse,
    CustomerUpdateRequest,
)
from app.shared.events import DomainEvent, EventDispatcher
from app.shared.schemas import PaginatedResponse, PaginationParams


@dataclass
class CustomerCreatedEvent(DomainEvent):
    customer_id: str = ""
    customer_name: str = ""
    organization_id: str = ""
    created_by_id: str = ""


@dataclass
class CustomerUpdatedEvent(DomainEvent):
    customer_id: str = ""
    customer_name: str = ""
    organization_id: str = ""
    updated_by_id: str = ""


class CustomerService:
    """Service managing customer account directory, health scores, and lifecycles."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = CustomerRepository(session)

    async def create_customer(
        self,
        request: CustomerCreateRequest,
        organization_id: str,
        user_id: str,
    ) -> CustomerResponse:
        """Creates a new customer account record with tenant isolation."""
        customer = Customer(
            organization_id=organization_id,
            name=request.name.strip(),
            industry=request.industry,
            tier=request.tier,
            status=request.status,
            website=request.website,
            phone=request.phone,
            email=request.email,
            annual_revenue=request.annual_revenue,
            employee_count=request.employee_count,
            address=request.address,
            city=request.city,
            state=request.state,
            country=request.country,
            postal_code=request.postal_code,
            tags=request.tags,
            notes=request.notes,
            health_score=80 if request.status in (CustomerStatus.ACTIVE_CUSTOMER, CustomerStatus.VIP) else 70,
            churn_risk_score=10 if request.status in (CustomerStatus.ACTIVE_CUSTOMER, CustomerStatus.VIP) else 25,
            created_by_id=user_id,
            updated_by_id=user_id,
        )
        created = await self.repo.create(customer)
        logger.info(f"Customer created: {created.name} ({created.id}) in org {organization_id}")

        EventDispatcher.dispatch_background(
            CustomerCreatedEvent(
                customer_id=created.id,
                customer_name=created.name,
                organization_id=organization_id,
                created_by_id=user_id,
            )
        )
        return CustomerResponse.model_validate(created)

    async def get_customer(self, customer_id: str, organization_id: str) -> CustomerDetailResponse:
        """Retrieves customer 360 detail record."""
        customer = await self.repo.get_by_id_scoped(customer_id, organization_id)
        if not customer:
            raise EntityNotFoundException("Customer", customer_id)

        return CustomerDetailResponse(
            id=customer.id,
            organization_id=customer.organization_id,
            name=customer.name,
            industry=customer.industry,
            tier=customer.tier,
            status=customer.status,
            website=customer.website,
            phone=customer.phone,
            email=customer.email,
            annual_revenue=customer.annual_revenue,
            employee_count=customer.employee_count,
            address=customer.address,
            city=customer.city,
            state=customer.state,
            country=customer.country,
            postal_code=customer.postal_code,
            health_score=customer.health_score,
            churn_risk_score=customer.churn_risk_score,
            tags=customer.tags,
            notes=customer.notes,
            created_at=customer.created_at,
            updated_at=customer.updated_at,
            contacts_count=len(customer.contacts) if customer.contacts else 0,
            activities_count=len(customer.activities) if customer.activities else 0,
            total_pipeline_value=0.0,
        )

    async def update_customer(
        self,
        customer_id: str,
        request: CustomerUpdateRequest,
        organization_id: str,
        user_id: str,
    ) -> CustomerResponse:
        """Updates customer account details."""
        customer = await self.repo.get_by_id_scoped(customer_id, organization_id)
        if not customer:
            raise EntityNotFoundException("Customer", customer_id)

        update_data = request.model_dump(exclude_unset=True)
        update_data["updated_by_id"] = user_id

        updated = await self.repo.update(customer, update_data)
        logger.info(f"Customer updated: {updated.name} ({updated.id})")

        EventDispatcher.dispatch_background(
            CustomerUpdatedEvent(
                customer_id=updated.id,
                customer_name=updated.name,
                organization_id=organization_id,
                updated_by_id=user_id,
            )
        )
        return CustomerResponse.model_validate(updated)

    async def delete_customer(self, customer_id: str, organization_id: str) -> None:
        """Deletes customer record (with cascading contacts & activities)."""
        customer = await self.repo.get_by_id_scoped(customer_id, organization_id)
        if not customer:
            raise EntityNotFoundException("Customer", customer_id)
        await self.repo.delete(customer)
        logger.info(f"Customer deleted: {customer.name} ({customer.id})")

    async def list_customers(
        self,
        params: PaginationParams,
        organization_id: str,
        tier: Optional[CustomerTier] = None,
        status: Optional[CustomerStatus] = None,
        industry: Optional[str] = None,
    ) -> PaginatedResponse[CustomerResponse]:
        """Lists customers with pagination and filtering."""
        items, total = await self.repo.list_customers_filtered(
            params=params,
            organization_id=organization_id,
            tier=tier,
            status=status,
            industry=industry,
        )
        data = [CustomerResponse.model_validate(c) for c in items]
        return PaginatedResponse.create(
            items=data,
            total=total,
            params=params,
        )

    async def get_stats(self, organization_id: str) -> CustomerStatsResponse:
        """Returns customer aggregate KPIs."""
        stats = await self.repo.get_customer_stats(organization_id)
        return CustomerStatsResponse(**stats)
