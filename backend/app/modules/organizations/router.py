from typing import Any, Dict, List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_current_user, get_db_session
from app.modules.identity.models import User
from app.modules.organizations.schemas import (
    InvitationAcceptRequest,
    InvitationCreateRequest,
    InvitationResponse,
    MemberResponse,
    MemberUpdateRequest,
    OrganizationCreateRequest,
    OrganizationDetailResponse,
    OrganizationResponse,
    OrganizationUpdateRequest,
    RoleResponse,
)
from app.modules.organizations.service import OrganizationService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/organizations", tags=["Organizations & Multi-Tenancy"])


def get_org_service(session: AsyncSession = Depends(get_db_session)) -> OrganizationService:
    return OrganizationService(session)


@router.post(
    "",
    response_model=APIResponse[OrganizationDetailResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Create a new tenant organization workspace",
)
async def create_organization(
    request_data: OrganizationCreateRequest,
    current_user: User = Depends(get_current_user),
    service: OrganizationService = Depends(get_org_service),
):
    org = await service.create_organization(current_user.id, request_data)
    return APIResponse.ok(data=org)


@router.get(
    "",
    response_model=APIResponse[List[OrganizationResponse]],
    status_code=status.HTTP_200_OK,
    summary="List all organizations the authenticated user belongs to",
)
async def list_my_organizations(
    current_user: User = Depends(get_current_user),
    service: OrganizationService = Depends(get_org_service),
):
    orgs = await service.get_user_organizations(current_user.id)
    return APIResponse.ok(data=orgs)


@router.post(
    "/invitations/accept",
    response_model=APIResponse[MemberResponse],
    status_code=status.HTTP_200_OK,
    summary="Accept an invitation token to join an organization",
)
async def accept_invitation(
    request_data: InvitationAcceptRequest,
    current_user: User = Depends(get_current_user),
    service: OrganizationService = Depends(get_org_service),
):
    member = await service.accept_invitation(request_data.invitation_token, current_user.id)
    return APIResponse.ok(data=member)


@router.get(
    "/{id}",
    response_model=APIResponse[OrganizationDetailResponse],
    status_code=status.HTTP_200_OK,
    summary="Get organization details with member role and permissions",
)
async def get_organization(
    id: str,
    current_user: User = Depends(get_current_user),
    service: OrganizationService = Depends(get_org_service),
):
    org = await service.get_organization_details(id, current_user.id)
    return APIResponse.ok(data=org)


@router.put(
    "/{id}",
    response_model=APIResponse[OrganizationResponse],
    status_code=status.HTTP_200_OK,
    summary="Update organization profile settings",
)
async def update_organization(
    id: str,
    request_data: OrganizationUpdateRequest,
    current_user: User = Depends(get_current_user),
    service: OrganizationService = Depends(get_org_service),
):
    updated = await service.update_organization(id, request_data, current_user.id)
    return APIResponse.ok(data=updated)


@router.get(
    "/{id}/members",
    response_model=APIResponse[List[MemberResponse]],
    status_code=status.HTTP_200_OK,
    summary="List team members of an organization",
)
async def list_members(
    id: str,
    current_user: User = Depends(get_current_user),
    service: OrganizationService = Depends(get_org_service),
):
    members = await service.list_members(id, current_user.id)
    return APIResponse.ok(data=members)


@router.post(
    "/{id}/invitations",
    response_model=APIResponse[InvitationResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Invite a new user to the organization",
)
async def invite_member(
    id: str,
    request_data: InvitationCreateRequest,
    current_user: User = Depends(get_current_user),
    service: OrganizationService = Depends(get_org_service),
):
    invite = await service.invite_member(id, request_data, current_user.id)
    return APIResponse.ok(data=invite)


@router.get(
    "/{id}/invitations",
    response_model=APIResponse[List[InvitationResponse]],
    status_code=status.HTTP_200_OK,
    summary="List pending invitations for the organization",
)
async def list_invitations(
    id: str,
    current_user: User = Depends(get_current_user),
    service: OrganizationService = Depends(get_org_service),
):
    invites = await service.list_invitations(id, current_user.id)
    return APIResponse.ok(data=invites)


@router.put(
    "/{id}/members/{member_id}/role",
    response_model=APIResponse[MemberResponse],
    status_code=status.HTTP_200_OK,
    summary="Update role for a team member",
)
async def update_member_role(
    id: str,
    member_id: str,
    request_data: MemberUpdateRequest,
    current_user: User = Depends(get_current_user),
    service: OrganizationService = Depends(get_org_service),
):
    updated = await service.update_member_role(id, member_id, request_data.role_id, current_user.id)
    return APIResponse.ok(data=updated)


@router.delete(
    "/{id}/members/{member_id}",
    response_model=APIResponse[Dict[str, str]],
    status_code=status.HTTP_200_OK,
    summary="Remove a team member from the organization",
)
async def remove_member(
    id: str,
    member_id: str,
    current_user: User = Depends(get_current_user),
    service: OrganizationService = Depends(get_org_service),
):
    await service.remove_member(id, member_id, current_user.id)
    return APIResponse.ok(data={"message": "Member removed successfully."})


@router.get(
    "/{id}/roles",
    response_model=APIResponse[List[RoleResponse]],
    status_code=status.HTTP_200_OK,
    summary="List available roles and permissions for organization",
)
async def list_roles(
    id: str,
    service: OrganizationService = Depends(get_org_service),
):
    roles = await service.list_roles(id)
    return APIResponse.ok(data=roles)
