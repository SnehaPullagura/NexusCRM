from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import re
from typing import List, Optional, Sequence, Tuple
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.exceptions import (
    AuthorizationException,
    ConflictException,
    EntityNotFoundException,
    ValidationException,
)
from app.core.logging import logger
from app.modules.identity.repository import UserRepository
from app.modules.organizations.models import (
    InvitationStatus,
    Organization,
    OrganizationInvitation,
    OrganizationMember,
    Role,
)
from app.modules.organizations.repository import (
    InvitationRepository,
    MemberRepository,
    OrganizationRepository,
    RoleRepository,
)
from app.modules.organizations.schemas import (
    InvitationCreateRequest,
    InvitationResponse,
    MemberResponse,
    OrganizationCreateRequest,
    OrganizationDetailResponse,
    OrganizationResponse,
    OrganizationUpdateRequest,
    RoleResponse,
)
from app.shared.events import DomainEvent, EventDispatcher


@dataclass
class OrganizationCreatedEvent(DomainEvent):
    organization_id: str = ""
    organization_name: str = ""
    creator_user_id: str = ""


@dataclass
class MemberInvitedEvent(DomainEvent):
    organization_id: str = ""
    email: str = ""
    role_name: str = ""
    invitation_token: str = ""


class OrganizationService:
    """Service handling multi-tenant organizations, memberships, invitations, and RBAC."""

    def __init__(self, session: AsyncSession):
        self.session = session
        self.org_repo = OrganizationRepository(session)
        self.member_repo = MemberRepository(session)
        self.role_repo = RoleRepository(session)
        self.invitation_repo = InvitationRepository(session)
        self.user_repo = UserRepository(session)

    async def create_organization(
        self,
        creator_user_id: str,
        request: OrganizationCreateRequest,
    ) -> OrganizationDetailResponse:
        """Creates a new tenant organization and assigns creator as Owner."""
        # 1. Generate or validate slug
        raw_slug = request.slug or request.name
        slug = re.sub(r"[^a-zA-Z0-9-]", "-", raw_slug.lower()).strip("-")
        if not slug:
            slug = f"org-{uuid.uuid4().hex[:8]}"

        # Ensure slug uniqueness
        existing = await self.org_repo.get_by_slug(slug)
        if existing:
            slug = f"{slug}-{uuid.uuid4().hex[:6]}"

        # 2. Seed system roles if first run
        await self.role_repo.seed_system_roles_and_permissions()

        # 3. Create organization
        org = Organization(
            name=request.name.strip(),
            slug=slug,
            currency=request.currency.upper(),
            timezone=request.timezone,
            logo_url=request.logo_url,
            is_active=True,
        )
        created_org = await self.org_repo.create(org)

        # 4. Assign creator as Owner
        owner_role = await self.role_repo.get_system_role("Owner")
        if not owner_role:
            raise EntityNotFoundException("Role", "Owner")

        membership = OrganizationMember(
            organization_id=created_org.id,
            user_id=creator_user_id,
            role_id=owner_role.id,
            is_active=True,
        )
        await self.member_repo.create(membership)
        logger.info(f"Organization created: {created_org.name} ({created_org.id}) by user {creator_user_id}")

        # 5. Dispatch domain event
        EventDispatcher.dispatch_background(
            OrganizationCreatedEvent(
                organization_id=created_org.id,
                organization_name=created_org.name,
                creator_user_id=creator_user_id,
            )
        )

        return OrganizationDetailResponse(
            id=created_org.id,
            name=created_org.name,
            slug=created_org.slug,
            logo_url=created_org.logo_url,
            currency=created_org.currency,
            timezone=created_org.timezone,
            is_active=created_org.is_active,
            created_at=created_org.created_at,
            members_count=1,
            current_user_role="Owner",
            current_user_permissions=[p.name for p in owner_role.permissions],
        )

    async def get_user_organizations(self, user_id: str) -> List[OrganizationResponse]:
        """Lists all active organizations where user has membership."""
        orgs = await self.org_repo.list_user_organizations(user_id)
        return [OrganizationResponse.model_validate(o) for o in orgs]

    async def get_organization_details(self, organization_id: str, user_id: str) -> OrganizationDetailResponse:
        """Retrieves details of an organization with caller's role and permissions."""
        org = await self.org_repo.get_by_id_or_raise(organization_id)
        membership = await self.member_repo.get_membership(organization_id, user_id)
        if not membership:
            raise AuthorizationException("You are not a member of this organization.")

        members = await self.member_repo.list_by_organization(organization_id)
        role = membership.role
        permissions = [p.name for p in role.permissions] if role else []

        return OrganizationDetailResponse(
            id=org.id,
            name=org.name,
            slug=org.slug,
            logo_url=org.logo_url,
            currency=org.currency,
            timezone=org.timezone,
            is_active=org.is_active,
            created_at=org.created_at,
            members_count=len(members),
            current_user_role=role.name if role else "Member",
            current_user_permissions=permissions,
        )

    async def update_organization(
        self,
        organization_id: str,
        request: OrganizationUpdateRequest,
        user_id: str,
    ) -> OrganizationResponse:
        """Updates organization settings (requires settings:manage permission)."""
        await self._assert_permission(organization_id, user_id, "settings:manage")
        org = await self.org_repo.get_by_id_or_raise(organization_id)
        update_data = request.model_dump(exclude_unset=True)
        updated = await self.org_repo.update(org, update_data)
        return OrganizationResponse.model_validate(updated)

    async def list_members(self, organization_id: str, user_id: str) -> List[MemberResponse]:
        """Lists all active team members in the organization."""
        membership = await self.member_repo.get_membership(organization_id, user_id)
        if not membership:
            raise AuthorizationException("You are not a member of this organization.")

        members = await self.member_repo.list_by_organization(organization_id)
        return [MemberResponse.model_validate(m) for m in members]

    async def invite_member(
        self,
        organization_id: str,
        request: InvitationCreateRequest,
        invited_by_id: str,
    ) -> InvitationResponse:
        """Issues an organization invitation token (requires team:manage permission)."""
        await self._assert_permission(organization_id, invited_by_id, "team:manage")
        email_clean = request.email.lower().strip()

        # Check if user is already a member
        existing_user = await self.user_repo.get_by_email(email_clean)
        if existing_user:
            existing_member = await self.member_repo.get_membership(organization_id, existing_user.id)
            if existing_member:
                raise ConflictException(f"User '{email_clean}' is already a member of this organization.")

        role = await self.role_repo.get_by_id_or_raise(request.role_id)

        token = f"inv_{uuid.uuid4().hex}"
        invitation = OrganizationInvitation(
            organization_id=organization_id,
            email=email_clean,
            role_id=role.id,
            invited_by_id=invited_by_id,
            invitation_token=token,
            status=InvitationStatus.PENDING,
            expires_at=datetime.now(timezone.utc) + timedelta(days=7),
        )
        created = await self.invitation_repo.create(invitation)
        logger.info(f"Member invitation created for {email_clean} in org {organization_id}")

        EventDispatcher.dispatch_background(
            MemberInvitedEvent(
                organization_id=organization_id,
                email=email_clean,
                role_name=role.name,
                invitation_token=token,
            )
        )

        return InvitationResponse.model_validate(created)

    async def list_invitations(self, organization_id: str, user_id: str) -> List[InvitationResponse]:
        """Lists pending invitations for the organization."""
        await self._assert_permission(organization_id, user_id, "team:manage")
        invites = await self.invitation_repo.list_pending_for_org(organization_id)
        return [InvitationResponse.model_validate(i) for i in invites]

    async def accept_invitation(self, token: str, user_id: str) -> MemberResponse:
        """Accepts a pending invitation and enrolls authenticated user."""
        invitation = await self.invitation_repo.get_active_by_token(token)
        if not invitation:
            raise ValidationException("Invitation token is invalid or has expired.")

        # Verify user email matches invitation (or enroll authenticated user)
        existing_membership = await self.member_repo.get_membership(invitation.organization_id, user_id)
        if existing_membership:
            invitation.status = InvitationStatus.ACCEPTED
            await self.session.flush()
            return MemberResponse.model_validate(existing_membership)

        membership = OrganizationMember(
            organization_id=invitation.organization_id,
            user_id=user_id,
            role_id=invitation.role_id,
            is_active=True,
        )
        created_member = await self.member_repo.create(membership)

        invitation.status = InvitationStatus.ACCEPTED
        await self.session.flush()
        logger.info(f"User {user_id} accepted invitation to organization {invitation.organization_id}")

        return MemberResponse.model_validate(created_member)

    async def update_member_role(
        self,
        organization_id: str,
        member_id: str,
        new_role_id: str,
        user_id: str,
    ) -> MemberResponse:
        """Updates a member's role (requires team:manage permission)."""
        await self._assert_permission(organization_id, user_id, "team:manage")
        member = await self.member_repo.get_by_id_or_raise(member_id)
        if member.organization_id != organization_id:
            raise AuthorizationException("Member does not belong to this organization.")

        role = await self.role_repo.get_by_id_or_raise(new_role_id)
        member.role_id = role.id
        await self.session.flush()
        await self.session.refresh(member)
        return MemberResponse.model_validate(member)

    async def remove_member(
        self,
        organization_id: str,
        member_id: str,
        user_id: str,
    ) -> None:
        """Removes a member from organization (cannot remove self if only Owner)."""
        await self._assert_permission(organization_id, user_id, "team:manage")
        member = await self.member_repo.get_by_id_or_raise(member_id)
        if member.organization_id != organization_id:
            raise AuthorizationException("Member does not belong to this organization.")

        # Check if removing the only Owner
        if member.role and member.role.name == "Owner":
            all_members = await self.member_repo.list_by_organization(organization_id)
            owners = [m for m in all_members if m.role and m.role.name == "Owner"]
            if len(owners) <= 1:
                raise ValidationException("Cannot remove the sole Owner of an organization.")

        await self.member_repo.delete(member)
        logger.info(f"Member {member_id} removed from organization {organization_id}")

    async def list_roles(self, organization_id: Optional[str] = None) -> List[RoleResponse]:
        """Lists available system and tenant-specific roles."""
        roles = await self.role_repo.list_roles_for_org(organization_id)
        return [RoleResponse.model_validate(r) for r in roles]

    async def _assert_permission(self, organization_id: str, user_id: str, required_permission: str) -> None:
        """Verifies that user is a member of the organization and has the required permission."""
        membership = await self.member_repo.get_membership(organization_id, user_id)
        if not membership:
            raise AuthorizationException("You are not a member of this organization.")

        role = membership.role
        if not role:
            raise AuthorizationException("Your account has no assigned role in this organization.")

        perm_names = [p.name for p in role.permissions]
        if required_permission not in perm_names and "Owner" != role.name:
            raise AuthorizationException(
                f"Missing required permission: '{required_permission}'. Current role: '{role.name}'."
            )
