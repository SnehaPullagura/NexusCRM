# NexusCRM Development Rules & Guidelines

## 1. Golden Rules
1. **No Code Duplication**: Shared capabilities (pagination, filtering, sorting, auth, tenant validation, search, events) must live in `backend/app/shared/` or `frontend/src/components/ui/` / `frontend/src/services/`.
2. **No Database Logic in Routers**: Routers only handle request parsing, status codes, and service delegation. Repositories handle database interactions.
3. **Strict Tenant Isolation**: Never perform a database query on tenant entities without scoping by `organization_id`.
4. **No Hardcoded Secrets**: Secrets and configurations must be loaded via Pydantic `BaseSettings` (`app.core.config.Settings`).
5. **Standard Responses**: All API endpoints must return either `StandardResponse` or `PaginatedResponse` using `app.shared.schemas`.
6. **Meaningful Git Commits**: Commit at the completion of each phase using standard conventional commit formats (`feat(phase-X): description`).
7. **Automated Testing**: Every new business service, repository, and router must have corresponding pytest tests in `backend/tests/`.

---

## 2. API Response Standard

All backend endpoints must utilize the standard response models:

```python
from app.shared.schemas import APIResponse, PaginatedResponse

# Single resource
@router.get("/{id}", response_model=APIResponse[CustomerSchema])
async def get_customer(id: UUID, service: CustomerService = Depends()):
    customer = await service.get_by_id(id)
    return APIResponse.ok(data=customer)

# Paginated resource
@router.get("", response_model=PaginatedResponse[CustomerSchema])
async def list_customers(
    params: PaginationParams = Depends(),
    service: CustomerService = Depends()
):
    items, total = await service.list_paginated(params)
    return PaginatedResponse.create(items=items, total=total, params=params)
```
