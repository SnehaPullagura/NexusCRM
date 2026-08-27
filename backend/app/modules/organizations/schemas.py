from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from app.modules.identity.schemas import UserResponse
from app.modules.organizations.models import InvitationStatus


class PermissionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    description: Optional[str] = None
    module: str


class RoleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    description: Optional[str] = None
    is_system: bool
    permissions: List[PermissionResponse] = Field(default_factory=list)


class MemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    user_id: str
    role_id: str
    is_active: bool
    joined_at: datetime
    role: RoleResponse
    user: UserResponse


class MemberUpdateRequest(BaseModel):
    role_id: str


class OrganizationCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    slug: Optional[str] = Field(default=None, max_length=150)
    currency: str = Field(default="USD", max_length=10)
    timezone: str = Field(default="UTC", max_length=50)
    logo_url: Optional[str] = Field(default=None, max_length=500)


class OrganizationUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=150)
    currency: Optional[str] = Field(default=None, max_length=10)
    timezone: Optional[str] = Field(default=None, max_length=50)
    logo_url: Optional[str] = Field(default=None, max_length=500)


class OrganizationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    slug: str
    logo_url: Optional[str] = None
    currency: str
    timezone: str
    is_active: bool
    created_at: datetime


class OrganizationDetailResponse(OrganizationResponse):
    members_count: int = 0
    current_user_role: Optional[str] = None
    current_user_permissions: List[str] = Field(default_factory=list)


class InvitationCreateRequest(BaseModel):
    email: EmailStr
    role_id: str


class InvitationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    organization_id: str
    email: EmailStr
    role_id: str
    status: InvitationStatus
    invitation_token: str
    expires_at: datetime
    created_at: datetime
    role: Optional[RoleResponse] = None


class InvitationAcceptRequest(BaseModel):
    invitation_token: str
