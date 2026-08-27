# NexusCRM Database Design

## 1. Schema Overview

NexusCRM uses PostgreSQL as its primary transactional database. The schema is organized around multi-tenant isolation, UUID primary keys, and comprehensive audit timestamps.

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERS : has
    ORGANIZATIONS ||--o{ CUSTOMERS : owns
    ORGANIZATIONS ||--o{ LEADS : owns
    ORGANIZATIONS ||--o{ OPPORTUNITIES : owns
    ORGANIZATIONS ||--o{ ACTIVITIES : records
    ORGANIZATIONS ||--o{ PRODUCTS : catalogs
    ORGANIZATIONS ||--o{ QUOTES : issues
    ORGANIZATIONS ||--o{ INVOICES : generates
    
    USERS ||--o{ ORGANIZATION_MEMBERS : participates
    USERS ||--o{ ACTIVITIES : performs
    
    CUSTOMERS ||--o{ CONTACTS : contains
    CUSTOMERS ||--o{ OPPORTUNITIES : relates_to
    CUSTOMERS ||--o{ ACTIVITIES : logs
    CUSTOMERS ||--o{ JOURNEY_EVENTS : tracks
    CUSTOMERS ||--o{ INVOICES : billed_to
    
    PIPELINES ||--o{ PIPELINE_STAGES : configures
    PIPELINE_STAGES ||--o{ OPPORTUNITIES : categorizes
    
    OPPORTUNITIES ||--o{ QUOTES : creates
    QUOTES ||--o{ QUOTE_ITEMS : contains
    INVOICES ||--o{ INVOICE_ITEMS : contains
```

---

## 2. Common Model Mixins

All ORM models derive from SQLAlchemy declarative base and include standard mixins:
- `UUIDPrimaryKeyMixin`: UUIDv4 primary key (`id: UUID = Field(default_factory=uuid4)`).
- `TimestampMixin`: `created_at: DateTime(timezone=True)`, `updated_at: DateTime(timezone=True)`.
- `TenantMixin`: `organization_id: UUID` (Foreign key to `organizations.id`, indexed for multi-tenant query speed).
- `AuditMixin`: `created_by_id: UUID`, `updated_by_id: UUID` (Foreign keys to `users.id`).
