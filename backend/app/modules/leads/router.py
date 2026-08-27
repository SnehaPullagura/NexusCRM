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
from app.modules.leads.models import LeadPriority, LeadSource, LeadStatus
from app.modules.leads.schemas import (
    LeadConvertRequest,
    LeadConvertResponse,
    LeadCreateRequest,
    LeadDetailResponse,
    LeadResponse,
    LeadStatsResponse,
    LeadUpdateRequest,
)
from app.modules.leads.service import LeadService
from app.shared.schemas import APIResponse, PaginatedResponse, PaginationParams, SortOrder

router = APIRouter(prefix="/leads", tags=["Leads & Qualification"])


def get_lead_service(session: AsyncSession = Depends(get_db_session)) -> LeadService:
    return LeadService(session)


@router.post(
    "",
    response_model=APIResponse[LeadResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Capture / create a sales lead",
    dependencies=[Depends(require_permission("lead:create"))],
)
async def create_lead(
    request_data: LeadCreateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: LeadService = Depends(get_lead_service),
):
    lead = await service.create_lead(request_data, org_id, current_user.id)
    return APIResponse.ok(data=lead)


@router.get(
    "",
    response_model=PaginatedResponse[LeadResponse],
    status_code=status.HTTP_200_OK,
    summary="List leads with status/source/priority filters and search",
    dependencies=[Depends(require_permission("lead:read"))],
)
async def list_leads(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    sort_by: Optional[str] = Query(default="created_at"),
    sort_order: SortOrder = Query(default=SortOrder.DESC),
    status: Optional[LeadStatus] = Query(default=None),
    source: Optional[LeadSource] = Query(default=None),
    priority: Optional[LeadPriority] = Query(default=None),
    assigned_to_id: Optional[str] = Query(default=None),
    org_id: str = Depends(get_current_organization_id),
    service: LeadService = Depends(get_lead_service),
):
    params = PaginationParams(page=page, page_size=page_size, search=search, sort_by=sort_by, sort_order=sort_order)
    return await service.list_leads(
        params=params,
        organization_id=org_id,
        status=status,
        source=source,
        priority=priority,
        assigned_to_id=assigned_to_id,
    )


@router.get(
    "/stats",
    response_model=APIResponse[LeadStatsResponse],
    status_code=status.HTTP_200_OK,
    summary="Get lead aggregate KPIs and conversion numbers",
    dependencies=[Depends(require_permission("lead:read"))],
)
async def get_lead_stats(
    org_id: str = Depends(get_current_organization_id),
    service: LeadService = Depends(get_lead_service),
):
    stats = await service.get_stats(org_id)
    return APIResponse.ok(data=stats)


@router.get(
    "/{id}",
    response_model=APIResponse[LeadDetailResponse],
    status_code=status.HTTP_200_OK,
    summary="Get lead details",
    dependencies=[Depends(require_permission("lead:read"))],
)
async def get_lead(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: LeadService = Depends(get_lead_service),
):
    lead = await service.get_lead(id, org_id)
    return APIResponse.ok(data=lead)


@router.put(
    "/{id}",
    response_model=APIResponse[LeadResponse],
    status_code=status.HTTP_200_OK,
    summary="Update lead record",
    dependencies=[Depends(require_permission("lead:update"))],
)
async def update_lead(
    id: str,
    request_data: LeadUpdateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: LeadService = Depends(get_lead_service),
):
    updated = await service.update_lead(id, request_data, org_id, current_user.id)
    return APIResponse.ok(data=updated)


@router.post(
    "/{id}/convert",
    response_model=APIResponse[LeadConvertResponse],
    status_code=status.HTTP_200_OK,
    summary="1-Click Convert Lead to Customer + Contact + Opportunity Deal",
    dependencies=[Depends(require_permission("lead:convert"))],
)
async def convert_lead(
    id: str,
    request_data: LeadConvertRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: LeadService = Depends(get_lead_service),
):
    conversion = await service.convert_lead(id, request_data, org_id, current_user.id)
    return APIResponse.ok(data=conversion)


@router.delete(
    "/{id}",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Delete lead record",
    dependencies=[Depends(require_permission("lead:delete"))],
)
async def delete_lead(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: LeadService = Depends(get_lead_service),
):
    await service.delete_lead(id, org_id)
    return APIResponse.ok(data={"message": "Lead deleted successfully."})
