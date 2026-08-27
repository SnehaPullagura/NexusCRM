import pytest
from httpx import AsyncClient
from app.core.exceptions import EntityNotFoundException, TenantAccessViolationException
from app.main import app


@pytest.mark.asyncio
async def test_exception_handler_standard_format(client: AsyncClient):
    # Dynamically register a test route that raises EntityNotFoundException
    @app.get("/api/v1/test-error/not-found")
    async def trigger_not_found():
        raise EntityNotFoundException("Customer", "cust-999")

    response = await client.get("/api/v1/test-error/not-found")
    assert response.status_code == 404
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "CUSTOMER_NOT_FOUND"
    assert "cust-999" in data["error"]["message"]
    assert "timestamp" in data


@pytest.mark.asyncio
async def test_tenant_access_denied_exception(client: AsyncClient):
    @app.get("/api/v1/test-error/tenant-denied")
    async def trigger_tenant_denied():
        raise TenantAccessViolationException("Cross-tenant access prohibited.")

    response = await client.get("/api/v1/test-error/tenant-denied")
    assert response.status_code == 403
    data = response.json()
    assert data["success"] is False
    assert data["error"]["code"] == "TENANT_ACCESS_DENIED"
