import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.collaboration.models import CollaborationWarRoom, WarRoomStatus
from app.modules.collaboration.repository import CollaborationRepository
from app.modules.collaboration.schemas import (
    AddNoteRequest,
    WarRoomCreate,
    WarRoomResponse,
)

logger = logging.getLogger("NexusCRM.Collaboration.Service")

SAMPLE_WAR_ROOMS = [
    {
        "title": "Q3 Enterprise Mega-Deal: Fortune 50 FinTech Cloud Migration ($2.4M ARR)",
        "description": "Multi-stakeholder war room with Solution Architects, Legal Counsel, and Global VP Sales.",
        "pinned_notes": [
            {"id": "n1", "author": "Elena Rostova (AE)", "content": "Procurement requested 3-year upfront payment with 15% volume discount cap.", "color": "#0284c7"},
            {"id": "n2", "author": "Marcus Vance (Solutions)", "content": "Architecture validation passed. Customer VPC peering approved by InfoSec.", "color": "#10b981"},
        ],
    }
]


class CollaborationService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = CollaborationRepository(session)

    async def list_war_rooms(self, org_id: str) -> List[WarRoomResponse]:
        rooms = await self.repo.list_war_rooms(org_id)
        if not rooms:
            for s in SAMPLE_WAR_ROOMS:
                room = CollaborationWarRoom(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    title=s["title"],
                    description=s["description"],
                    status=WarRoomStatus.ACTIVE,
                    active_participants=["Elena Rostova", "Marcus Vance", "Sophia Chen"],
                    pinned_notes=s["pinned_notes"],
                    created_by="user_admin_01",
                )
                await self.repo.save_war_room(room)
            rooms = await self.repo.list_war_rooms(org_id)

        return [WarRoomResponse.model_validate(r) for r in rooms]

    async def create_war_room(self, org_id: str, user_id: str, payload: WarRoomCreate) -> WarRoomResponse:
        room = CollaborationWarRoom(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            opportunity_id=payload.opportunity_id,
            title=payload.title,
            description=payload.description,
            status=WarRoomStatus.ACTIVE,
            active_participants=["Current User"],
            pinned_notes=[],
            created_by=user_id,
        )
        saved = await self.repo.save_war_room(room)
        return WarRoomResponse.model_validate(saved)

    async def add_note(self, org_id: str, room_id: str, payload: AddNoteRequest) -> WarRoomResponse:
        room = await self.repo.get_war_room_by_id(org_id, room_id)
        if not room:
            raise EntityNotFoundException("CollaborationWarRoom", room_id)

        new_notes = list(room.pinned_notes)
        new_notes.append(
            {
                "id": f"note_{uuid.uuid4().hex[:8]}",
                "author": payload.author_name,
                "content": payload.content,
                "color": payload.color,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        )
        room.pinned_notes = new_notes
        saved = await self.repo.save_war_room(room)
        return WarRoomResponse.model_validate(saved)

    async def delete_war_room(self, org_id: str, room_id: str) -> None:
        room = await self.repo.get_war_room_by_id(org_id, room_id)
        if not room:
            raise EntityNotFoundException("CollaborationWarRoom", room_id)
        await self.repo.delete_war_room(room)
