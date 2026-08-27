from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.white_label.schemas import (
    WhiteLabelResponse,
    WhiteLabelUpdate,
)
from app.modules.white_label.service import WhiteLabelService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/white-label", tags=["Enterprise Multi-Tenant White-Labeling & Brand Customization"])


def get_white_label_service(session: AsyncSession = Depends(get_db_session)) -> WhiteLabelService:
    return WhiteLabelService(session)


@router.get(
    "/branding",
    response_model=APIResponse[WhiteLabelResponse],
    summary="Get tenant custom branding theme, colors, and DNS configuration",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_branding(
    org_id: str = Depends(get_current_organization_id),
    service: WhiteLabelService = Depends(get_white_label_service),
):
    brand = await service.get_branding(org_id)
    return APIResponse.ok(data=brand)


@router.put(
    "/branding",
    response_model=APIResponse[WhiteLabelResponse],
    summary="Update custom domain CNAME, primary brand palette, and logos",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def update_branding(
    payload: WhiteLabelUpdate,
    org_id: str = Depends(get_current_organization_id),
    service: WhiteLabelService = Depends(get_white_label_service),
):
    brand = await service.update_branding(org_id, payload)
    return APIResponse.ok(data=brand)
