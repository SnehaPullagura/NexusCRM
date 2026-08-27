from typing import List
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import (
    get_current_organization_id,
    get_db_session,
    require_permission,
)
from app.modules.search.schemas import (
    QuickCommand,
    SearchEntityType,
    SearchResponse,
)
from app.modules.search.service import SearchService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/search", tags=["Unified Search Engine"])


def get_search_service(session: AsyncSession = Depends(get_db_session)) -> SearchService:
    return SearchService(session)


@router.get(
    "",
    response_model=APIResponse[SearchResponse],
    status_code=status.HTTP_200_OK,
    summary="Search across all CRM domain entities with relevance ranking and facet counts",
    dependencies=[Depends(require_permission("customer:read"))],
)
async def search_entities(
    q: str = Query(..., min_length=1, description="Search query term"),
    entity_type: SearchEntityType = Query(default=SearchEntityType.ALL),
    limit: int = Query(default=30, ge=1, le=100),
    org_id: str = Depends(get_current_organization_id),
    service: SearchService = Depends(get_search_service),
):
    results = await service.search_entities(
        query=q,
        organization_id=org_id,
        entity_filter=entity_type,
        limit=limit,
    )
    return APIResponse.ok(data=results)


@router.get(
    "/commands",
    response_model=APIResponse[List[QuickCommand]],
    status_code=status.HTTP_200_OK,
    summary="Get global navigation commands and quick action shortcuts for the command palette",
)
async def get_commands():
    commands = SearchService.get_quick_commands()
    return APIResponse.ok(data=commands)
