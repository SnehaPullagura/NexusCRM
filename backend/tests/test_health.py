import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_root_endpoint(client: AsyncClient):
    response = await client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["app"] == "NexusCRM"
    assert data["api_v1"] == "/api/v1"


@pytest.mark.asyncio
async def test_health_check(client: AsyncClient):
    response = await client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["data"]["status"] == "healthy"
    assert data["data"]["app_name"] == "NexusCRM"
    assert "uptime_seconds" in data["data"]


@pytest.mark.asyncio
async def test_database_health_check(client: AsyncClient):
    response = await client.get("/api/v1/health/db")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "database_connected" in data["data"]


@pytest.mark.asyncio
async def test_system_metrics(client: AsyncClient):
    response = await client.get("/api/v1/health/system")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "platform" in data["data"]
    assert "python_version" in data["data"]


@pytest.mark.asyncio
async def test_modules_status(client: AsyncClient):
    response = await client.get("/api/v1/health/modules")
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["data"]["total_modules"] >= 20
    assert "01_identity" in data["data"]["modules"]
