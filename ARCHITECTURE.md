# NexusCRM Architecture Documentation

## 1. System Philosophy: Modular Monolith

NexusCRM is architected as a **Modular Monolith** with an internal **Event-Driven Domain Architecture**.

### Why Modular Monolith?
- **Domain Clarity**: Every business domain (Identity, Customers, Leads, Opportunities, Activities, Invoices, AI) is encapsulated in its own module directory with strict public interfaces.
- **High Cohesion, Low Coupling**: Modules interact through clearly defined services or internal asynchronous domain events, preventing spaghetti dependencies.
- **Operational Simplicity**: Single deployable unit, shared database transactions where needed, with an easy path to microservices if specific domains ever require independent scaling.

---

## 2. Layered Module Structure

Each domain module in `backend/app/modules/<domain>/` strictly implements the 5-layer separation:

```text
modules/<domain>/
├── models.py         # SQLAlchemy 2.0 ORM entities with TenantMixin
├── schemas.py        # Pydantic v2 validation and serialization schemas
├── repository.py     # Database queries, filters, and transaction boundaries
├── service.py        # Core business rules, validation, and domain event dispatch
└── router.py         # FastAPI HTTP routes, status codes, and dependency injection
```

---

## 3. Cross-Cutting Concerns

### A. Tenant Isolation
Every database table holding organization-specific data inherits from `TenantMixin` (`organization_id: UUID`). The base repository automatically scopes all `SELECT`, `UPDATE`, and `DELETE` operations to the authenticated user's `current_organization_id`.

### B. Standard API Envelope
All REST API endpoints produce consistent JSON responses:
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "page_size": 20,
    "total_items": 150,
    "total_pages": 8
  },
  "timestamp": "2026-08-27T09:30:00Z"
}
```

Errors follow an immutable standard structure:
```json
{
  "success": false,
  "error": {
    "code": "ENTITY_NOT_FOUND",
    "message": "The requested resource was not found",
    "details": {}
  },
  "timestamp": "2026-08-27T09:30:00Z"
}
```

### C. Domain Event Bus
Domain events (e.g. `LeadConvertedEvent`, `OpportunityStageChangedEvent`, `ActivityLoggedEvent`) are dispatched asynchronously via `app.shared.events.EventDispatcher`. Event handlers trigger notifications, update journey event streams, refresh customer health metrics, and queue AI recommendations without blocking the HTTP request thread.

---

## 4. Frontend Architecture

- **State Management**: TanStack Query for server state caching, invalidation, and optimistic updates.
- **Component Architecture**: Atomic UI primitives in `src/components/ui/` combined into feature pages in `src/features/<domain>/`.
- **API Client**: Centralized Axios instance with JWT refresh token interceptors and automatic envelope unwrapping.
