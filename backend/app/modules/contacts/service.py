from dataclasses import dataclass
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException
from app.core.logging import logger
from app.modules.contacts.models import Contact
from app.modules.contacts.repository import ContactRepository
from app.modules.contacts.schemas import (
    ContactCreateRequest,
    ContactDetailResponse,
    ContactResponse,
    ContactUpdateRequest,
)
from app.shared.events import DomainEvent, EventDispatcher
from app.shared.schemas import PaginatedResponse, PaginationParams


@dataclass
class ContactCreatedEvent(DomainEvent):
    contact_id: str = ""
    contact_name: str = ""
    organization_id: str = ""
    customer_id: Optional[str] = None


class ContactService:
    """Service managing business contacts and decision makers."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = ContactRepository(session)

    async def create_contact(
        self,
        request: ContactCreateRequest,
        organization_id: str,
        user_id: str,
    ) -> ContactResponse:
        """Creates a new contact linked to tenant organization."""
        contact = Contact(
            organization_id=organization_id,
            customer_id=request.customer_id,
            first_name=request.first_name.strip(),
            last_name=request.last_name.strip(),
            email=request.email.lower().strip(),
            phone=request.phone,
            job_title=request.job_title,
            department=request.department,
            is_primary=request.is_primary,
            is_decision_maker=request.is_decision_maker,
            linkedin_url=request.linkedin_url,
            notes=request.notes,
            created_by_id=user_id,
            updated_by_id=user_id,
        )
        created = await self.repo.create(contact)
        logger.info(f"Contact created: {created.full_name} ({created.id}) in org {organization_id}")

        EventDispatcher.dispatch_background(
            ContactCreatedEvent(
                contact_id=created.id,
                contact_name=created.full_name,
                organization_id=organization_id,
                customer_id=created.customer_id,
            )
        )
        return ContactResponse.model_validate(created)

    async def get_contact(self, contact_id: str, organization_id: str) -> ContactDetailResponse:
        contact = await self.repo.get_by_id_scoped(contact_id, organization_id)
        if not contact:
            raise EntityNotFoundException("Contact", contact_id)

        return ContactDetailResponse(
            id=contact.id,
            organization_id=contact.organization_id,
            customer_id=contact.customer_id,
            first_name=contact.first_name,
            last_name=contact.last_name,
            full_name=contact.full_name,
            email=contact.email,
            phone=contact.phone,
            job_title=contact.job_title,
            department=contact.department,
            is_primary=contact.is_primary,
            is_decision_maker=contact.is_decision_maker,
            linkedin_url=contact.linkedin_url,
            notes=contact.notes,
            created_at=contact.created_at,
            updated_at=contact.updated_at,
            customer_name=contact.customer.name if contact.customer else None,
        )

    async def update_contact(
        self,
        contact_id: str,
        request: ContactUpdateRequest,
        organization_id: str,
        user_id: str,
    ) -> ContactResponse:
        contact = await self.repo.get_by_id_scoped(contact_id, organization_id)
        if not contact:
            raise EntityNotFoundException("Contact", contact_id)

        update_data = request.model_dump(exclude_unset=True)
        update_data["updated_by_id"] = user_id

        updated = await self.repo.update(contact, update_data)
        logger.info(f"Contact updated: {updated.full_name} ({updated.id})")
        return ContactResponse.model_validate(updated)

    async def delete_contact(self, contact_id: str, organization_id: str) -> None:
        contact = await self.repo.get_by_id_scoped(contact_id, organization_id)
        if not contact:
            raise EntityNotFoundException("Contact", contact_id)
        await self.repo.delete(contact)
        logger.info(f"Contact deleted: {contact.full_name} ({contact.id})")

    async def list_contacts(
        self,
        params: PaginationParams,
        organization_id: str,
        customer_id: Optional[str] = None,
        is_primary: Optional[bool] = None,
        is_decision_maker: Optional[bool] = None,
    ) -> PaginatedResponse[ContactResponse]:
        items, total = await self.repo.list_contacts_filtered(
            params=params,
            organization_id=organization_id,
            customer_id=customer_id,
            is_primary=is_primary,
            is_decision_maker=is_decision_maker,
        )
        data = [ContactResponse.model_validate(c) for c in items]
        return PaginatedResponse.create(
            items=data,
            total=total,
            params=params,
        )

    async def list_by_customer(self, customer_id: str, organization_id: str) -> List[ContactResponse]:
        contacts = await self.repo.list_by_customer(customer_id, organization_id)
        return [ContactResponse.model_validate(c) for c in contacts]
