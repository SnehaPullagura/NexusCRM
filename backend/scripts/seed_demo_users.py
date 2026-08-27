import asyncio
import uuid
from sqlalchemy import select
from app.core.database import AsyncSessionLocal
from app.core.security import get_password_hash
from app.modules.identity.models import User
from app.modules.organizations.models import Organization, OrganizationMember, Role


async def seed():
    async with AsyncSessionLocal() as session:
        # 1. Organization
        stmt = select(Organization).where(Organization.slug == "nexus-enterprise")
        res = await session.execute(stmt)
        org = res.scalars().first()
        if not org:
            org = Organization(
                id=str(uuid.uuid4()),
                name="Nexus Enterprise Global",
                slug="nexus-enterprise",
                currency="USD",
                timezone="UTC",
                is_active=True,
            )
            session.add(org)
            await session.flush()
            print(f"[+] Created organization: {org.name} ({org.slug})")
        else:
            print(f"[*] Organization already exists: {org.name}")

        # 2. System Role
        stmt = select(Role).where(Role.name == "Admin", Role.organization_id == org.id)
        res = await session.execute(stmt)
        admin_role = res.scalars().first()
        if not admin_role:
            admin_role = Role(
                id=str(uuid.uuid4()),
                name="Admin",
                description="Full administrative access to organization",
                organization_id=org.id,
                is_system=True,
            )
            session.add(admin_role)
            await session.flush()
            print(f"[+] Created Admin role: {admin_role.id}")

        # 3. Users to seed
        accounts = [
            ("admin@nexus.local", "NexusAdmin2026!", "Nexus", "Admin", True),
            ("alex.murphy@omni.io", "RoboCopPassword99!", "Alex", "Murphy", False),
            ("admin@nexuscrm.io", "NexusAdmin2026!", "System", "Admin", True),
            ("demo@nexuscrm.cloud", "DemoPassword123!", "Demo", "User", False),
        ]

        for email, password, first, last, is_super in accounts:
            stmt = select(User).where(User.email == email)
            res = await session.execute(stmt)
            user = res.scalars().first()
            if not user:
                user = User(
                    id=str(uuid.uuid4()),
                    email=email,
                    hashed_password=get_password_hash(password),
                    first_name=first,
                    last_name=last,
                    is_active=True,
                    is_verified=True,
                    is_superuser=is_super,
                )
                session.add(user)
                await session.flush()
                print(f"[+] Created user: {user.email}")
            else:
                user.hashed_password = get_password_hash(password)
                user.is_active = True
                user.is_verified = True
                print(f"[*] Updated password & active status for user: {user.email}")

            # Ensure membership
            stmt = select(OrganizationMember).where(
                OrganizationMember.organization_id == org.id,
                OrganizationMember.user_id == user.id,
            )
            res = await session.execute(stmt)
            membership = res.scalars().first()
            if not membership:
                membership = OrganizationMember(
                    id=str(uuid.uuid4()),
                    organization_id=org.id,
                    user_id=user.id,
                    role_id=admin_role.id,
                    is_active=True,
                )
                session.add(membership)
                print(f"[+] Added membership for {user.email} in {org.name}")

        await session.commit()
        print("[SUCCESS] All demo accounts and organizations seeded successfully!")


if __name__ == "__main__":
    asyncio.run(seed())
