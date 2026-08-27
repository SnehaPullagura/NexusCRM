from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_organization_id, get_current_user_id, get_db_session, require_permission
from app.modules.collaboration.schemas import (
    AddNoteRequest,
    WarRoomCreate,
    WarRoomResponse,
)
from app.modules.collaboration.service import CollaborationService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/collaboration", tags=["Enterprise Real-Time Deal War Rooms & Live Workspace Hub"])


def get_collab_service(session: AsyncSession = Depends(get_db_session)) -> CollaborationService:
    return CollaborationService(session)


@router.get(
    "/war-rooms",
    response_model=APIResponse[List[WarRoomResponse]],
    summary="List active collaborative deal war rooms",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def list_war_rooms(
    org_id: str = Depends(get_current_organization_id),
    service: CollaborationService = Depends(get_collab_service),
):
    rooms = await service.list_war_rooms(org_id)
    return APIResponse.ok(data=rooms)


@router.post(
    "/war-rooms",
    response_model=APIResponse[WarRoomResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new collaborative deal war room",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def create_war_room(
    payload: WarRoomCreate,
    org_id: str = Depends(get_current_organization_id),
    user_id: str = Depends(get_current_user_id),
    service: CollaborationService = Depends(get_collab_service),
):
    room = await service.create_war_room(org_id, user_id, payload)
    return APIResponse.created(data=room)


@router.post(
    "/war-rooms/{room_id}/notes",
    response_model=APIResponse[WarRoomResponse],
    summary="Post collaborative sticky note onto war room board",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def add_note(
    room_id: str,
    payload: AddNoteRequest,
    org_id: str = Depends(get_current_organization_id),
    service: CollaborationService = Depends(get_collab_service),
):
    room = await service.add_note(org_id, room_id, payload)
    return APIResponse.ok(data=room)


@router.delete(
    "/war-rooms/{room_id}",
    response_model=APIResponse[dict],
    summary="Archive or delete deal war room",
    dependencies=[Depends(require_permission("organization:read"))],
)
async def delete_war_room(
    room_id: str,
    org_id: str = Depends(get_current_organization_id),
    service: CollaborationService = Depends(get_collab_service),
):
    await service.delete_war_room(org_id, room_id)
    return APIResponse.ok(data={"deleted": True, "room_id": room_id})
