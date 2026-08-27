from typing import Any, Dict
from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_db_session
from app.modules.identity.models import User
from app.modules.identity.schemas import (
    ChangePasswordRequest,
    RefreshTokenRequest,
    TokenResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
    UserUpdateRequest,
)
from app.modules.identity.service import IdentityService
from app.shared.schemas import APIResponse

router = APIRouter(prefix="/auth", tags=["Identity & Authentication"])


def get_identity_service(session: AsyncSession = Depends(get_db_session)) -> IdentityService:
    return IdentityService(session)


@router.post(
    "/register",
    response_model=APIResponse[TokenResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user account",
)
async def register(
    request_data: UserRegisterRequest,
    request: Request,
    service: IdentityService = Depends(get_identity_service),
):
    client_ip = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")
    tokens = await service.register(request_data, client_ip=client_ip, user_agent=user_agent)
    return APIResponse.ok(data=tokens)


@router.post(
    "/login",
    response_model=APIResponse[TokenResponse],
    status_code=status.HTTP_200_OK,
    summary="Authenticate user and issue JWT tokens",
)
async def login(
    request_data: UserLoginRequest,
    request: Request,
    service: IdentityService = Depends(get_identity_service),
):
    client_ip = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")
    tokens = await service.authenticate(request_data, client_ip=client_ip, user_agent=user_agent)
    return APIResponse.ok(data=tokens)


@router.post(
    "/refresh",
    response_model=APIResponse[TokenResponse],
    status_code=status.HTTP_200_OK,
    summary="Rotate refresh token and issue new access token",
)
async def refresh_token(
    request_data: RefreshTokenRequest,
    request: Request,
    service: IdentityService = Depends(get_identity_service),
):
    client_ip = request.client.host if request.client else None
    user_agent = request.headers.get("user-agent")
    tokens = await service.refresh_tokens(
        request_data.refresh_token, client_ip=client_ip, user_agent=user_agent
    )
    return APIResponse.ok(data=tokens)


@router.post(
    "/logout",
    response_model=APIResponse[Dict[str, str]],
    status_code=status.HTTP_200_OK,
    summary="Revoke active user refresh session",
)
async def logout(
    request_data: RefreshTokenRequest,
    service: IdentityService = Depends(get_identity_service),
):
    await service.logout(request_data.refresh_token)
    return APIResponse.ok(data={"message": "Logged out successfully."})


# Profile routes (require authentication dependency from api.dependencies)
from app.api.dependencies import get_current_user


@router.get(
    "/me",
    response_model=APIResponse[UserResponse],
    status_code=status.HTTP_200_OK,
    summary="Get profile of authenticated user",
)
async def get_current_user_profile(
    current_user: User = Depends(get_current_user),
):
    return APIResponse.ok(data=UserResponse.model_validate(current_user))


@router.put(
    "/me",
    response_model=APIResponse[UserResponse],
    status_code=status.HTTP_200_OK,
    summary="Update profile of authenticated user",
)
async def update_current_user_profile(
    update_data: UserUpdateRequest,
    current_user: User = Depends(get_current_user),
    service: IdentityService = Depends(get_identity_service),
):
    updated = await service.update_profile(current_user.id, update_data)
    return APIResponse.ok(data=updated)


@router.post(
    "/change-password",
    response_model=APIResponse[Dict[str, str]],
    status_code=status.HTTP_200_OK,
    summary="Change user password and revoke existing sessions",
)
async def change_password(
    request_data: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    service: IdentityService = Depends(get_identity_service),
):
    await service.change_password(current_user.id, request_data)
    return APIResponse.ok(data={"message": "Password changed successfully."})
