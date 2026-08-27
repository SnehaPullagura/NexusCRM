from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_current_user,
    get_db_session,
    require_permission,
)
from app.modules.contacts.schemas import (
    ContactCreateRequest,
    ContactDetailResponse,
    ContactResponse,
    ContactUpdateRequest,
)
from app.modules.contacts.service import ContactService
from app.modules.identity.models import User
from app.shared.schemas import APIResponse, PaginatedResponse, PaginationParams, SortOrder

router = APIRouter(prefix="/contacts", tags=["Contacts Directory"])


def get_contact_service(session: AsyncSession = Depends(get_db_session)) -> ContactService:
    return ContactService(session)


@router.post(
    "",
    response_model=APIResponse[ContactResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new contact record",
    dependencies=[Depends(require_permission("contact:create"))],
)
async def create_contact(
    request_data: ContactCreateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: ContactService = Depends(get_contact_service),
):
    contact = await service.create_contact(request_data, org_id, current_user.id)
    return APIResponse.ok(data=contact)


@router.get(
    "",
    response_model=PaginatedResponse[ContactResponse],
    status_code=status.HTTP_200_OK,
    summary="List contacts with search, customer filtering, and pagination",
    dependencies=[Depends(require_permission("contact:read"))],
)
async def list_contacts(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    sort_by: Optional[str] = Query(default="created_at"),
    sort_order: SortOrder = Query(default=SortOrder.DESC),
    customer_id: Optional[str] = Query(default=None),
    is_primary: Optional[bool] = Query(default=None),
    is_decision_maker: Optional[bool] = Query(default=None),
    org_id: str = Depends(get_current_organization_id),
    service: ContactService = Depends(get_contact_service),
):
    params = PaginationParams(page=page, page_size=page_size, search=search, sort_by=sort_by, sort_order=sort_order)
    return await service.list_contacts(params, org_id, customer_id, is_primary, is_decision_maker)


@router.get(
    "/by-customer/{customer_id}",
    response_model=APIResponse[List[ContactResponse]],
    status_code=status.HTTP_200_OK,
    summary="Get all contacts associated with a specific customer account",
    dependencies=[Depends(require_permission("contact:read"))],
)
async def list_contacts_by_customer(
    customer_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: ContactService = Depends(get_contact_service),
):
    contacts = await service.list_by_customer(customer_id, org_id)
    return APIResponse.ok(data=contacts)


@router.get(
    "/{id}",
    response_model=APIResponse[ContactDetailResponse],
    status_code=status.HTTP_200_OK,
    summary="Get contact details",
    dependencies=[Depends(require_permission("contact:read"))],
)
async def get_contact(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: ContactService = Depends(get_contact_service),
):
    contact = await service.get_contact(id, org_id)
    return APIResponse.ok(data=contact)


@router.put(
    "/{id}",
    response_model=APIResponse[ContactResponse],
    status_code=status.HTTP_200_OK,
    summary="Update contact record",
    dependencies=[Depends(require_permission("contact:update"))],
)
async def update_contact(
    id: str,
    request_data: ContactUpdateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: ContactService = Depends(get_contact_service),
):
    updated = await service.update_contact(id, request_data, org_id, current_user.id)
    return APIResponse.ok(data=updated)


@router.delete(
    "/{id}",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Delete contact record",
    dependencies=[Depends(require_permission("contact:delete"))],
)
async def delete_contact(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: ContactService = Depends(get_contact_service),
):
    await service.delete_contact(id, org_id)
    return APIResponse.ok(data={"message": "Contact deleted successfully."})
