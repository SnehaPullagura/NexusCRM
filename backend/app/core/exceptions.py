from typing import Any, Dict, Optional
from fastapi import Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from app.core.logging import logger
from datetime import datetime, timezone


class NexusCRMException(Exception):
    """Base exception for all domain errors in NexusCRM."""

    def __init__(
        self,
        message: str,
        code: str = "INTERNAL_ERROR",
        status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR,
        details: Optional[Dict[str, Any]] = None,
    ):
        self.message = message
        self.code = code
        self.status_code = status_code
        self.details = details or {}
        super().__init__(self.message)


class EntityNotFoundException(NexusCRMException):
    def __init__(self, entity_name: str, identifier: Any, details: Optional[Dict[str, Any]] = None):
        super().__init__(
            message=f"{entity_name} with identifier '{identifier}' was not found.",
            code=f"{entity_name.upper()}_NOT_FOUND",
            status_code=status.HTTP_404_NOT_FOUND,
            details=details,
        )


class TenantAccessViolationException(NexusCRMException):
    def __init__(
        self,
        message: str = "Cross-tenant access violation.",
        code: str = "TENANT_ACCESS_DENIED",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            code=code,
            status_code=status.HTTP_403_FORBIDDEN,
            details=details,
        )


class AuthenticationException(NexusCRMException):
    def __init__(
        self,
        message: str = "Invalid credentials or token.",
        code: str = "AUTHENTICATION_FAILED",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            code=code,
            status_code=status.HTTP_401_UNAUTHORIZED,
            details=details,
        )


class AuthorizationException(NexusCRMException):
    def __init__(
        self,
        message: str = "Insufficient permissions to perform this action.",
        code: str = "PERMISSION_DENIED",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            code=code,
            status_code=status.HTTP_403_FORBIDDEN,
            details=details,
        )


class ConflictException(NexusCRMException):
    def __init__(
        self,
        message: str,
        code: str = "RESOURCE_CONFLICT",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            code=code,
            status_code=status.HTTP_409_CONFLICT,
            details=details,
        )


class ValidationException(NexusCRMException):
    def __init__(
        self,
        message: str,
        code: str = "VALIDATION_ERROR",
        details: Optional[Dict[str, Any]] = None,
    ):
        super().__init__(
            message=message,
            code=code,
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            details=details,
        )


def format_error_response(code: str, message: str, details: Dict[str, Any], status_code: int) -> JSONResponse:
    """Standardizes JSON error responses across the entire application."""
    payload = {
        "success": False,
        "error": {
            "code": code,
            "message": message,
            "details": details,
        },
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    return JSONResponse(status_code=status_code, content=payload)


async def nexuscrm_exception_handler(request: Request, exc: NexusCRMException) -> JSONResponse:
    """Handles domain-specific NexusCRM exceptions."""
    logger.warning(f"Domain exception on {request.method} {request.url.path}: [{exc.code}] {exc.message}")
    return format_error_response(
        code=exc.code,
        message=exc.message,
        details=exc.details,
        status_code=exc.status_code,
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    """Handles FastAPI Pydantic schema validation failures."""
    details = {"errors": exc.errors()}
    logger.warning(f"Validation error on {request.method} {request.url.path}: {details}")
    return format_error_response(
        code="REQUEST_VALIDATION_ERROR",
        message="The request payload contains invalid fields or formats.",
        details=details,
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
    )


async def generic_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Handles unhandled 500 runtime exceptions."""
    logger.exception(f"Unhandled server error on {request.method} {request.url.path}: {exc}")
    return format_error_response(
        code="INTERNAL_SERVER_ERROR",
        message="An unexpected internal server error occurred. Please try again later.",
        details={"type": type(exc).__name__},
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
