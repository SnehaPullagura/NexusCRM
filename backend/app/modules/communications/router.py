from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_current_user,
    get_db_session,
    require_permission,
)
from app.modules.communications.models import (
    CommunicationChannel,
    CommunicationDirection,
)
from app.modules.communications.schemas import (
    CommunicationStatsResponse,
    MessageResponse,
    MessageSendRequest,
    TemplateCreateRequest,
    TemplatePreviewRequest,
    TemplatePreviewResponse,
    TemplateResponse,
)
from app.modules.communications.service import CommunicationService
from app.modules.identity.models import User
from app.shared.schemas import APIResponse, PaginatedResponse, PaginationParams, SortOrder

router = APIRouter(prefix="/communications", tags=["Communication Hub & Templates"])


def get_communication_service(session: AsyncSession = Depends(get_db_session)) -> CommunicationService:
    return CommunicationService(session)


@router.get(
    "/templates",
    response_model=APIResponse[List[TemplateResponse]],
    status_code=status.HTTP_200_OK,
    summary="List omnichannel message templates",
    dependencies=[Depends(require_permission("communication:read"))],
)
async def list_templates(
    org_id: str = Depends(get_current_organization_id),
    service: CommunicationService = Depends(get_communication_service),
):
    templates = await service.list_templates(org_id)
    return APIResponse.ok(data=templates)


@router.post(
    "/templates",
    response_model=APIResponse[TemplateResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a reusable message template",
    dependencies=[Depends(require_permission("communication:write"))],
)
async def create_template(
    request_data: TemplateCreateRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: CommunicationService = Depends(get_communication_service),
):
    tpl = await service.create_template(request_data, org_id, current_user.id)
    return APIResponse.ok(data=tpl)


@router.post(
    "/templates/preview",
    response_model=APIResponse[TemplatePreviewResponse],
    status_code=status.HTTP_200_OK,
    summary="Preview variable token interpolation for a template",
    dependencies=[Depends(require_permission("communication:read"))],
)
async def preview_template(
    request_data: TemplatePreviewRequest,
    org_id: str = Depends(get_current_organization_id),
    service: CommunicationService = Depends(get_communication_service),
):
    preview = await service.preview_template(request_data, org_id)
    return APIResponse.ok(data=preview)


@router.post(
    "/send",
    response_model=APIResponse[MessageResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Send or log an omnichannel message",
    dependencies=[Depends(require_permission("communication:write"))],
)
async def send_message(
    request_data: MessageSendRequest,
    current_user: User = Depends(get_current_user),
    org_id: str = Depends(get_current_organization_id),
    service: CommunicationService = Depends(get_communication_service),
):
    msg = await service.send_message(request_data, org_id, current_user.id, current_user.email)
    return APIResponse.ok(data=msg)


@router.get(
    "/messages",
    response_model=PaginatedResponse[MessageResponse],
    status_code=status.HTTP_200_OK,
    summary="List sent and received communication message history",
    dependencies=[Depends(require_permission("communication:read"))],
)
async def list_messages(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    search: Optional[str] = Query(default=None),
    channel: Optional[CommunicationChannel] = Query(default=None),
    direction: Optional[CommunicationDirection] = Query(default=None),
    customer_id: Optional[str] = Query(default=None),
    contact_id: Optional[str] = Query(default=None),
    opportunity_id: Optional[str] = Query(default=None),
    org_id: str = Depends(get_current_organization_id),
    service: CommunicationService = Depends(get_communication_service),
):
    params = PaginationParams(page=page, page_size=page_size, search=search)
    return await service.list_messages(
        params=params,
        organization_id=org_id,
        channel=channel,
        direction=direction,
        customer_id=customer_id,
        contact_id=contact_id,
        opportunity_id=opportunity_id,
    )


@router.get(
    "/stats",
    response_model=APIResponse[CommunicationStatsResponse],
    status_code=status.HTTP_200_OK,
    summary="Get omnichannel messaging analytics and volume breakdown",
    dependencies=[Depends(require_permission("communication:read"))],
)
async def get_stats(
    org_id: str = Depends(get_current_organization_id),
    service: CommunicationService = Depends(get_communication_service),
):
    stats = await service.get_stats(org_id)
    return APIResponse.ok(data=stats)
