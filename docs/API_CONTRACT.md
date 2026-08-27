# NexusCRM Enterprise — API Specification & Architecture Contract

## Overview
NexusCRM exposes a comprehensive RESTful API spanning **22 business domains** and over **100+ endpoints**. The API is versioned under `/api/v1` and follows standard HTTP verbs, status codes, and JSON response wrapping.

---

## 🔐 Authentication & Multi-Tenancy Headers

All authenticated requests must provide the following HTTP headers:

| Header | Format | Description | Required |
| :--- | :--- | :--- | :---: |
| `Authorization` | `Bearer <JWT_ACCESS_TOKEN>` | Cryptographically signed RS256/HS256 JSON Web Token | Yes (except `/auth/*`, `/health/*`) |
| `X-Organization-Id` | `UUID` | Active organization workspace tenant context | Yes (for tenant-scoped resources) |
| `Content-Type` | `application/json` | Standard payload MIME format | Yes (for POST/PUT/PATCH) |

---

## 📦 Standard Envelope Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2026-08-27T12:00:00.000Z"
}
```

### Paginated Success Response
```json
{
  "success": true,
  "data": [ ... ],
  "meta": {
    "page": 1,
    "page_size": 25,
    "total_items": 150,
    "total_pages": 6,
    "has_next": true,
    "has_previous": false
  },
  "timestamp": "2026-08-27T12:00:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ENTITY_NOT_FOUND",
    "message": "Customer with identifier '8890-...' was not found.",
    "details": {}
  },
  "timestamp": "2026-08-27T12:00:00.000Z"
}
```

---

## 🗺️ Domain Router Index

| Prefix | Domain Description | Endpoints Count |
| :--- | :--- | :---: |
| `/api/v1/auth` | Identity, JWT Authentication, Refresh Rotation, Session Lifecycle | 7 |
| `/api/v1/organizations` | Workspace Multi-Tenancy, Team Invites, RBAC Roles | 8 |
| `/api/v1/customers` | Customer 360 Accounts, Tier Classification, Financial Metrics | 6 |
| `/api/v1/contacts` | Contact Directory, Association Graph, Relationship Tracking | 6 |
| `/api/v1/activities` | Polymorphic Chronological Interaction Stream & Audit Feed | 5 |
| `/api/v1/leads` | Inbound Qualification, Heuristic Scoring, 1-Click Conversion | 6 |
| `/api/v1/pipelines` | Sales Opportunity Pipelines, Kanban Stages, Won/Lost Tracking | 7 |
| `/api/v1/tasks` | Task SLAs, Reminders, Assignee Queues, Due-Date Badges | 6 |
| `/api/v1/communications` | Email/Call Dispatcher, Rich Omnichannel Templates | 5 |
| `/api/v1/products` | CPQ Product Catalog, Pricing Rules, Unit Margins | 5 |
| `/api/v1/quotes` | CPQ Multi-Line Quotes, Tiered Discounting, Quote Lifecycle | 6 |
| `/api/v1/invoices` | Quote-to-Invoice Conversion, Payment Ledger, PDF Receipts | 6 |
| `/api/v1/analytics` | Executive BI Dashboard, ARR Velocity, Conversion Funnels | 5 |
| `/api/v1/data-pipeline` | Async CSV Batch Importer, Field Mapping, Webhooks Dispatcher | 5 |
| `/api/v1/search` | Global Instant Fuzzy Search & Ctrl+K Command Palette | 2 |
| `/api/v1/ai-insights` | Predictive Lead Scoring & ML Deal Win Probability Classifier | 4 |
| `/api/v1/segmentation` | RFM 5-Cluster Segmentation & Next-Best-Action Engine | 3 |
| `/api/v1/forecasting` | Monte Carlo 1,000-Run Stochastic Revenue Simulator & Sandbox | 3 |
| `/api/v1/copilot` | Conversational CRM Copilot Assistant & Meeting Summarizer | 3 |
| `/api/v1/audit` | Immutable Audit Ledger, JSON Diffs, GDPR Right-to-Erasure | 5 |
| `/api/v1/custom-fields` | Dynamic Schema Extensibility & Multi-Type Validator Engine | 6 |
| `/api/v1/health` | System Health Probes, Database Connectivity, Metrics Telemetry | 4 |

---

## ⚡ Interactive Documentation
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc Interactive**: `http://localhost:8000/redoc`
- **Machine-readable OpenAPI Spec**: `docs/openapi.json`
