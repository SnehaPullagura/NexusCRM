import uuid
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import EntityNotFoundException, ValidationException
from app.modules.scim.models import ScimDirectoryUser
from app.modules.scim.repository import ScimRepository
from app.modules.scim.schemas import (
    ScimEmail,
    ScimListResponse,
    ScimName,
    ScimUserCreate,
    ScimUserResponse,
)

logger = logging.getLogger("NexusCRM.SCIM.Service")

SAMPLE_SCIM_USERS = [
    {
        "external_id": "00u1a2b3c4d5e6f7",
        "userName": "elena.rostova@enterprise.com",
        "givenName": "Elena",
        "familyName": "Rostova",
        "email": "elena.rostova@enterprise.com",
        "groups": ["Sales-Enterprise", "Okta-SSO-Allowed"],
    },
    {
        "external_id": "00u9z8y7x6w5v4u3",
        "userName": "marcus.vance@enterprise.com",
        "givenName": "Marcus",
        "familyName": "Vance",
        "email": "marcus.vance@enterprise.com",
        "groups": ["Solutions-Architecture", "Okta-SSO-Allowed"],
    },
]


class ScimService:
    def __init__(self, session: AsyncSession):
        self.session = session
        self.repo = ScimRepository(session)

    async def list_users(self, org_id: str) -> ScimListResponse:
        users = await self.repo.list_users(org_id)
        if not users:
            for s in SAMPLE_SCIM_USERS:
                u = ScimDirectoryUser(
                    id=str(uuid.uuid4()),
                    organization_id=org_id,
                    external_idp_id=s["external_id"],
                    user_name=s["userName"],
                    email=s["email"],
                    given_name=s["givenName"],
                    family_name=s["familyName"],
                    active=True,
                    groups=s["groups"],
                )
                await self.repo.save_user(u)
            users = await self.repo.list_users(org_id)

        resources = [
            ScimUserResponse(
                id=u.id,
                userName=u.user_name,
                name=ScimName(givenName=u.given_name, familyName=u.family_name),
                emails=[ScimEmail(value=u.email, primary=True)],
                active=u.active,
                groups=u.groups,
            )
            for u in users
        ]

        return ScimListResponse(
            totalResults=len(resources),
            itemsPerPage=50,
            startIndex=1,
            Resources=resources,
        )

    async def create_user(self, org_id: str, payload: ScimUserCreate) -> ScimUserResponse:
        user = ScimDirectoryUser(
            id=str(uuid.uuid4()),
            organization_id=org_id,
            external_idp_id=payload.externalId or f"ext_{uuid.uuid4().hex[:8]}",
            user_name=payload.userName,
            email=payload.emails[0].value if payload.emails else payload.userName,
            given_name=payload.name.givenName,
            family_name=payload.name.familyName,
            active=payload.active,
            groups=["Okta-SSO-Allowed"],
        )
        saved = await self.repo.save_user(user)

        return ScimUserResponse(
            id=saved.id,
            userName=saved.user_name,
            name=ScimName(givenName=saved.given_name, familyName=saved.family_name),
            emails=[ScimEmail(value=saved.email, primary=True)],
            active=saved.active,
            groups=saved.groups,
        )
