# NexusCRM API Specification

All endpoints are rooted under `/api/v1`.

## 1. System & Health
- `GET /api/v1/health`: Basic liveness check and app metadata.
- `GET /api/v1/health/db`: Database connectivity verification.
- `GET /api/v1/health/system`: Comprehensive memory, environment, and uptime metrics.

## 2. Authentication & Identity (`/api/v1/auth`)
- `POST /api/v1/auth/register`: User account creation.
- `POST /api/v1/auth/login`: Issue JWT Access & Refresh tokens.
- `POST /api/v1/auth/refresh`: Rotate refresh token and issue new access token.
- `POST /api/v1/auth/logout`: Revoke active session.
- `GET /api/v1/auth/me`: Retrieve current user profile and permissions.

## 3. Organizations & Tenancy (`/api/v1/organizations`)
- `GET /api/v1/organizations`: List user's organizations.
- `POST /api/v1/organizations`: Create a new tenant organization.
- `GET /api/v1/organizations/{id}/members`: List team members and roles.
- `POST /api/v1/organizations/{id}/invite`: Invite user to organization.

## 4. Customers & Contacts (`/api/v1/customers`, `/api/v1/contacts`)
- `GET /api/v1/customers`: Paginated search and filter list of customers.
- `POST /api/v1/customers`: Create customer record.
- `GET /api/v1/customers/{id}`: Detailed customer profile, journey summary, and health score.
- `GET /api/v1/customers/{id}/contacts`: Contacts associated with customer.

## 5. Unified Activity Stream (`/api/v1/activities`)
- `GET /api/v1/activities`: List activity feed scoped by customer, lead, or deal.
- `POST /api/v1/activities`: Log activity (Call, Email, Meeting, Note, Task).

## 6. Leads & Opportunities (`/api/v1/leads`, `/api/v1/opportunities`)
- `GET /api/v1/leads`: List and score leads.
- `POST /api/v1/leads/{id}/convert`: Convert lead to Customer + Contact + Opportunity.
- `GET /api/v1/opportunities`: Opportunity pipeline Kanban view.

## 7. AI & Analytics (`/api/v1/ai`, `/api/v1/analytics`)
- `POST /api/v1/ai/lead-scoring/predict`: Calculate predictive lead score.
- `POST /api/v1/ai/churn-risk/predict`: Calculate customer churn risk and key drivers.
- `GET /api/v1/ai/recommendations`: Next-best-action AI recommendations.
- `GET /api/v1/analytics/overview`: High-level revenue and sales metrics.
