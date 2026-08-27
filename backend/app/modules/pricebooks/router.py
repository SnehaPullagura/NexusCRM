from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_db_session, require_permission
from app.modules.pricebooks.schemas import (
    PricebookCreate,
    PricebookEntryCreate,
    PricebookEntryResponse,
    PricebookResponse,
)
from app.modules.pricebooks.service import PricebookService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/pricebooks", tags=["Enterprise Multi-Currency Pricebooks & Product Catalogs"])


def get_pricebook_service(session: AsyncSession = Depends(get_db_session)) -> PricebookService:
    return PricebookService(session)


@router.get(
    "",
    response_model=APIResponse[List[PricebookResponse]],
    summary="List all organization multi-currency pricebooks",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_pricebooks(
    org_id: str = Depends(get_current_organization_id),
    service: PricebookService = Depends(get_pricebook_service),
):
    pbs = await service.list_pricebooks(org_id)
    return APIResponse.ok(data=pbs)


@router.post(
    "",
    response_model=APIResponse[PricebookResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new currency or region pricebook",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def create_pricebook(
    payload: PricebookCreate,
    org_id: str = Depends(get_current_organization_id),
    service: PricebookService = Depends(get_pricebook_service),
):
    pb = await service.create_pricebook(org_id, payload)
    return APIResponse.created(data=pb)


@router.get(
    "/{pb_id}",
    response_model=APIResponse[PricebookResponse],
    summary="Get pricebook details by ID",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def get_pricebook(
    pb_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: PricebookService = Depends(get_pricebook_service),
):
    pb = await service.get_pricebook(org_id, pb_id)
    return APIResponse.ok(data=pb)


@router.get(
    "/{pb_id}/entries",
    response_model=APIResponse[List[PricebookEntryResponse]],
    summary="List entries and product pricing rates in pricebook",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_entries(
    pb_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: PricebookService = Depends(get_pricebook_service),
):
    entries = await service.list_entries(org_id, pb_id)
    return APIResponse.ok(data=entries)


@router.post(
    "/{pb_id}/entries",
    response_model=APIResponse[PricebookEntryResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Add product rate entry to pricebook",
    dependencies=[Depends(require_permission("organization:admin"))],
)
async def add_entry(
    pb_id: str,
    payload: PricebookEntryCreate,
    org_id: str = Depends(get_current_organization_id),
    service: PricebookService = Depends(get_pricebook_service),
):
    entry = await service.add_entry(org_id, pb_id, payload)
    return APIResponse.created(data=entry)
