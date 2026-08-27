from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_db_session,
    require_permission,
)
from app.modules.custom_fields.schemas import (
    CustomFieldDefinitionCreate,
    CustomFieldDefinitionResponse,
    CustomFieldDefinitionUpdate,
    EntityCustomFieldsResponse,
    SaveCustomFieldsRequest,
)
from app.modules.custom_fields.service import CustomFieldService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/custom-fields", tags=["Custom Fields & Schema Extensibility"])


def get_custom_field_service(session: AsyncSession = Depends(get_db_session)) -> CustomFieldService:
    return CustomFieldService(session)


@router.get(
    "/definitions",
    response_model=APIResponse[List[CustomFieldDefinitionResponse]],
    status_code=status.HTTP_200_OK,
    summary="List dynamic custom field schema definitions",
    dependencies=[Depends(require_permission("settings:read"))],
)
async def list_custom_field_definitions(
    entity_type: Optional[str] = Query(None, description="Filter by entity type (e.g. CUSTOMER, OPPORTUNITY)"),
    org_id: str = Depends(get_current_organization_id),
    service: CustomFieldService = Depends(get_custom_field_service),
):
    defns = await service.list_field_definitions(organization_id=org_id, entity_type=entity_type)
    return APIResponse.ok(data=defns)


@router.post(
    "/definitions",
    response_model=APIResponse[CustomFieldDefinitionResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new dynamic custom field definition",
    dependencies=[Depends(require_permission("settings:update"))],
)
async def create_custom_field_definition(
    payload: CustomFieldDefinitionCreate,
    org_id: str = Depends(get_current_organization_id),
    service: CustomFieldService = Depends(get_custom_field_service),
):
    defn = await service.create_field_definition(organization_id=org_id, payload=payload)
    return APIResponse.ok(data=defn)


@router.put(
    "/definitions/{id}",
    response_model=APIResponse[CustomFieldDefinitionResponse],
    status_code=status.HTTP_200_OK,
    summary="Update a dynamic custom field definition",
    dependencies=[Depends(require_permission("settings:update"))],
)
async def update_custom_field_definition(
    id: str,
    payload: CustomFieldDefinitionUpdate,
    org_id: str = Depends(get_current_organization_id),
    service: CustomFieldService = Depends(get_custom_field_service),
):
    defn = await service.update_field_definition(
        organization_id=org_id,
        definition_id=id,
        payload=payload,
    )
    return APIResponse.ok(data=defn)


@router.delete(
    "/definitions/{id}",
    response_model=APIResponse[Dict[str, Any]],
    status_code=status.HTTP_200_OK,
    summary="Delete a custom field definition and its associated values",
    dependencies=[Depends(require_permission("settings:update"))],
)
async def delete_custom_field_definition(
    id: str,
    org_id: str = Depends(get_current_organization_id),
    service: CustomFieldService = Depends(get_custom_field_service),
):
    await service.delete_field_definition(organization_id=org_id, definition_id=id)
    return APIResponse.ok(data={"deleted": True, "id": id})


@router.get(
    "/values/{entity_type}/{entity_id}",
    response_model=APIResponse[EntityCustomFieldsResponse],
    status_code=status.HTTP_200_OK,
    summary="Get custom field schema definitions and stored values for an entity",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def get_entity_custom_fields(
    entity_type: str,
    entity_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: CustomFieldService = Depends(get_custom_field_service),
):
    res = await service.get_entity_custom_fields(
        organization_id=org_id,
        entity_type=entity_type,
        entity_id=entity_id,
    )
    return APIResponse.ok(data=res)


@router.post(
    "/values/{entity_type}/{entity_id}",
    response_model=APIResponse[EntityCustomFieldsResponse],
    status_code=status.HTTP_200_OK,
    summary="Validate and save custom field values for a specific entity",
    dependencies=[Depends(require_permission("customer:update"))],
)
async def save_entity_custom_fields(
    entity_type: str,
    entity_id: str,
    payload: SaveCustomFieldsRequest,
    org_id: str = Depends(get_current_organization_id),
    service: CustomFieldService = Depends(get_custom_field_service),
):
    res = await service.save_entity_custom_fields(
        organization_id=org_id,
        entity_type=entity_type,
        entity_id=entity_id,
        payload=payload,
    )
    return APIResponse.ok(data=res)
