from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.assets.schemas import (
    CustomerAssetCreate,
    CustomerAssetResponse,
    LicenseVerificationResult,
)
from app.modules.assets.service import AssetService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/assets", tags=["Enterprise Customer Asset Tracking, Licensing & Entitlements"])


def get_asset_service(session: AsyncSession = Depends(get_db_session)) -> AssetService:
    return AssetService(session)


@router.get(
    "",
    response_model=APIResponse[List[CustomerAssetResponse]],
    summary="List provisioned customer software assets and licenses",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_assets(
    customer_id: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    org_id: str = Depends(get_current_organization_id),
    service: AssetService = Depends(get_asset_service),
):
    assets = await service.list_assets(org_id, customer_id=customer_id, limit=limit)
    return APIResponse.ok(data=assets)


@router.post(
    "",
    response_model=APIResponse[CustomerAssetResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Provision new customer asset and generate cryptographically signed license key",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_asset(
    payload: CustomerAssetCreate,
    org_id: str = Depends(get_current_organization_id),
    service: AssetService = Depends(get_asset_service),
):
    asset = await service.create_asset(org_id, payload)
    return APIResponse.created(data=asset)


@router.get(
    "/{asset_id}",
    response_model=APIResponse[CustomerAssetResponse],
    summary="Get customer asset by ID",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_asset(
    asset_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: AssetService = Depends(get_asset_service),
):
    asset = await service.get_asset(org_id, asset_id)
    return APIResponse.ok(data=asset)


@router.get(
    "/verify-license/{license_key}",
    response_model=APIResponse[LicenseVerificationResult],
    summary="Verify software license key validity and query feature entitlements",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def verify_license(
    license_key: str,
    org_id: str = Depends(get_current_organization_id),
    service: AssetService = Depends(get_asset_service),
):
    result = await service.verify_license_key(org_id, license_key)
    return APIResponse.ok(data=result)
