from datetime import datetime, timezone
from typing import List, Optional, Sequence
from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.modules.organizations.models import (
    InvitationStatus,
    Organization,
    OrganizationInvitation,
    OrganizationMember,
    Permission,
    Role,
    RolePermission,
)
from app.shared.repository import BaseRepository

# Standard system permission matrix definitions
SYSTEM_PERMISSIONS = [
    # Customer Domain
    ("customer:read", "View customer profiles and accounts", "customers"),
    ("customer:create", "Create new customer accounts", "customers"),
    ("customer:update", "Update customer details and custom fields", "customers"),
    ("customer:delete", "Delete customer records", "customers"),
    # Contact Domain
    ("contact:read", "View contact details", "contacts"),
    ("contact:create", "Create new contacts", "contacts"),
    ("contact:update", "Update contact details", "contacts"),
    ("contact:delete", "Delete contacts", "contacts"),
    # Lead Domain
    ("lead:read", "View leads and scores", "leads"),
    ("lead:create", "Create inbound/outbound leads", "leads"),
    ("lead:update", "Update lead status and qualifications", "leads"),
    ("lead:delete", "Delete leads", "leads"),
    ("lead:convert", "Convert qualified leads to customers/deals", "leads"),
    # Opportunity Domain
    ("opportunity:read", "View opportunities and pipelines", "opportunities"),
    ("opportunity:create", "Create opportunities", "opportunities"),
    ("opportunity:update", "Update opportunity stages and values", "opportunities"),
    ("opportunity:delete", "Delete opportunities", "opportunities"),
    # Activity Domain
    ("activity:read", "View activity stream", "activities"),
    ("activity:create", "Log calls, emails, meetings, and notes", "activities"),
    # Billing & Quote Domain
    ("quote:read", "View quotes and prices", "quotes"),
    ("quote:manage", "Create, send, and accept quotes", "quotes"),
    ("invoice:read", "View customer invoices", "invoices"),
    ("invoice:manage", "Generate and manage invoices", "invoices"),
    # Analytics & Reports
    ("analytics:read", "Access revenue analytics and dashboards", "analytics"),
    ("report:read", "Generate and export business reports", "reports"),
    # AI Intelligence
    ("ai:read", "View AI predictions, lead scores, and recommendations", "ai"),
    # Administration & Team
    ("team:manage", "Invite members, change roles, and remove members", "team"),
    ("settings:manage", "Configure organization settings and integrations", "settings"),
]

# Standard role mapping to permission name prefixes/tokens
SYSTEM_ROLE_DEFINITIONS = {
    "Owner": [p[0] for p in SYSTEM_PERMISSIONS],  # All permissions
    "Admin": [p[0] for p in SYSTEM_PERMISSIONS if p[0] != "organization:delete"],
    "Manager": [
        "customer:read", "customer:create", "customer:update",
        "contact:read", "contact:create", "contact:update",
        "lead:read", "lead:create", "lead:update", "lead:convert",
        "opportunity:read", "opportunity:create", "opportunity:update",
        "activity:read", "activity:create",
        "quote:read", "quote:manage", "invoice:read",
        "analytics:read", "report:read", "ai:read",
    ],
    "Sales Representative": [
        "customer:read", "customer:create", "customer:update",
        "contact:read", "contact:create", "contact:update",
        "lead:read", "lead:create", "lead:update", "lead:convert",
        "opportunity:read", "opportunity:create", "opportunity:update",
        "activity:read", "activity:create",
        "quote:read", "quote:manage",
        "ai:read",
    ],
    "Customer Success": [
        "customer:read", "customer:update",
        "contact:read", "contact:create", "contact:update",
        "activity:read", "activity:create",
        "invoice:read",
        "analytics:read", "ai:read",
    ],
    "Viewer": [
        "customer:read", "contact:read", "lead:read",
        "opportunity:read", "activity:read", "quote:read",
        "invoice:read", "analytics:read", "report:read", "ai:read",
    ],
}


class OrganizationRepository(BaseRepository[Organization]):
    def __init__(self, session: AsyncSession):
        super().__init__(Organization, session)

    async def get_by_slug(self, slug: str) -> Optional[Organization]:
        query = select(Organization).where(Organization.slug == slug.lower().strip())
        res = await self.session.execute(query)
        return res.scalar_one_or_none()

    async def list_user_organizations(self, user_id: str) -> Sequence[Organization]:
        """Returns all organizations where the user is an active member."""
        query = (
            select(Organization)
            .join(OrganizationMember, Organization.id == OrganizationMember.organization_id)
            .where(
                OrganizationMember.user_id == user_id,
                OrganizationMember.is_active == True,
                Organization.is_active == True,
            )
        )
        res = await self.session.execute(query)
        return res.scalars().all()


class RoleRepository(BaseRepository[Role]):
    def __init__(self, session: AsyncSession):
        super().__init__(Role, session)

    async def seed_system_roles_and_permissions(self) -> None:
        """Seeds standard permissions and system roles if not already present."""
        # 1. Seed Permissions
        perm_map = {}
        for name, desc, module in SYSTEM_PERMISSIONS:
            query = select(Permission).where(Permission.name == name)
            res = await self.session.execute(query)
            perm = res.scalar_one_or_none()
            if not perm:
                perm = Permission(name=name, description=desc, module=module)
                self.session.add(perm)
                await self.session.flush()
            perm_map[name] = perm

        # 2. Seed System Roles
        for role_name, allowed_perms in SYSTEM_ROLE_DEFINITIONS.items():
            query = select(Role).where(Role.name == role_name, Role.is_system == True)
            res = await self.session.execute(query)
            role = res.scalar_one_or_none()
            if not role:
                role = Role(
                    name=role_name,
                    description=f"Standard {role_name} system role",
                    is_system=True,
                )
                self.session.add(role)
                await self.session.flush()

                # Associate permissions
                for p_name in allowed_perms:
                    if p_name in perm_map:
                        link = RolePermission(role_id=role.id, permission_id=perm_map[p_name].id)
                        self.session.add(link)
                await self.session.flush()

    async def get_system_role(self, name: str) -> Optional[Role]:
        query = (
            select(Role)
            .options(selectinload(Role.permissions))
            .where(Role.name == name, Role.is_system == True)
        )
        res = await self.session.execute(query)
        return res.scalar_one_or_none()

    async def list_roles_for_org(self, organization_id: Optional[str] = None) -> Sequence[Role]:
        query = (
            select(Role)
            .options(selectinload(Role.permissions))
            .where((Role.is_system == True) | (Role.organization_id == organization_id))
        )
        res = await self.session.execute(query)
        return res.scalars().all()


class MemberRepository(BaseRepository[OrganizationMember]):
    def __init__(self, session: AsyncSession):
        super().__init__(OrganizationMember, session)

    async def get_membership(self, organization_id: str, user_id: str) -> Optional[OrganizationMember]:
        query = (
            select(OrganizationMember)
            .options(
                selectinload(OrganizationMember.role).selectinload(Role.permissions),
                selectinload(OrganizationMember.user),
            )
            .where(
                OrganizationMember.organization_id == organization_id,
                OrganizationMember.user_id == user_id,
                OrganizationMember.is_active == True,
            )
        )
        res = await self.session.execute(query)
        return res.scalar_one_or_none()

    async def list_by_organization(self, organization_id: str) -> Sequence[OrganizationMember]:
        query = (
            select(OrganizationMember)
            .options(
                selectinload(OrganizationMember.role).selectinload(Role.permissions),
                selectinload(OrganizationMember.user),
            )
            .where(
                OrganizationMember.organization_id == organization_id,
                OrganizationMember.is_active == True,
            )
        )
        res = await self.session.execute(query)
        return res.scalars().all()


class InvitationRepository(BaseRepository[OrganizationInvitation]):
    def __init__(self, session: AsyncSession):
        super().__init__(OrganizationInvitation, session)

    async def get_active_by_token(self, token: str) -> Optional[OrganizationInvitation]:
        now = datetime.now(timezone.utc)
        query = (
            select(OrganizationInvitation)
            .options(selectinload(OrganizationInvitation.role).selectinload(Role.permissions))
            .where(
                OrganizationInvitation.invitation_token == token,
                OrganizationInvitation.status == InvitationStatus.PENDING,
                OrganizationInvitation.expires_at > now,
            )
        )
        res = await self.session.execute(query)
        return res.scalar_one_or_none()

    async def list_pending_for_org(self, organization_id: str) -> Sequence[OrganizationInvitation]:
        query = (
            select(OrganizationInvitation)
            .options(selectinload(OrganizationInvitation.role).selectinload(Role.permissions))
            .where(
                OrganizationInvitation.organization_id == organization_id,
                OrganizationInvitation.status == InvitationStatus.PENDING,
            )
        )
        res = await self.session.execute(query)
        return res.scalars().all()
