# NexusCRM — Modern Enterprise SaaS CRM Platform

[![CI/CD](https://img.shields.io/badge/CI%2FCD-Passing-brightgreen.svg)]()
[![Python](https://img.shields.io/badge/Python-3.13-blue.svg)]()
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688.svg)]()
[![React](https://img.shields.io/badge/React-18.3-61DAFB.svg)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6.svg)]()
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF.svg)]()
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC.svg)]()
[![License](https://img.shields.io/badge/License-Proprietary-red.svg)]()

> **NexusCRM** is an enterprise-grade, multi-tenant B2B SaaS Customer Relationship Management and Revenue Intelligence platform built with a high-performance **Modular Monolith** architecture. It integrates traditional customer lifecycle management with embedded machine learning decision engines, real-time event streaming, deterministic health heuristics, CPQ quote-to-cash workflows, immutable audit ledgers, dynamic custom schemas, and conversational AI Copilot capabilities.

---

## 🏛️ System Architecture

NexusCRM is architected as a clean **Modular Monolith** where each business domain is encapsulated in its own isolated module with dedicated domain models, schemas, repositories, services, and REST routers. Cross-module communication is orchestrated via an asynchronous In-Memory Event Dispatcher and decoupled interfaces.

```
                               ┌────────────────────────────────────────┐
                               │       React 18 + Vite + Tailwind       │
                               │        Single Page Application         │
                               └───────────────────┬────────────────────┘
                                                   │ HTTPS / REST / WebSockets
                                                   ▼
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                FastAPI Modular Monolith Application                                    │
│                                                                                                        │
│  ┌───────────────────────┐  ┌───────────────────────┐  ┌───────────────────────┐  ┌─────────────────┐  │
│  │   Identity & Auth     │  │   Organizations &     │  │   Customers &         │  │   Leads &       │  │
│  │   (JWT + Argon2id)    │  │   Multi-Tenancy       │  │   Contacts Engine     │  │   Deals Kanban  │  │
│  └───────────────────────┘  └───────────────────────┘  └───────────────────────┘  └─────────────────┘  │
│  ┌───────────────────────┐  ┌───────────────────────┐  ┌───────────────────────┐  ┌─────────────────┐  │
│  │   CPQ Quotes &        │  │   Invoices & Stripe   │  │   Tasks, Notes &      │  │   Customer      │  │
│  │   Product Catalog     │  │   Billing Ledger      │  │   Calendar Reminders  │  │   Journey Intel │  │
│  └───────────────────────┘  └───────────────────────┘  └───────────────────────┘  └─────────────────┘  │
│  ┌───────────────────────┐  ┌───────────────────────┐  ┌───────────────────────┐  ┌─────────────────┐  │
│  │   AI Predictive Lead  │  │   RFM Segmentation &  │  │   Monte Carlo Revenue │  │   Nexus Copilot │  │
│  │   Scoring (scikit-learn)│ │   Next-Best-Action    │  │   Forecast Simulator  │  │   Assistant Engine│ │
│  └───────────────────────┘  └───────────────────────┘  └───────────────────────┘  └─────────────────┘  │
│  ┌───────────────────────┐  ┌───────────────────────┐  ┌───────────────────────┐  ┌─────────────────┐  │
│  │   Custom Field Engine │  │   Immutable Audit     │  │   Data Import /       │  │   Unified Cross │  │
│  │   (Schema Extensions) │  │   Ledger & GDPR Art17 │  │   Export & Webhooks   │  │   Entity Search │  │
│  └───────────────────────┘  └───────────────────────┘  └───────────────────────┘  └─────────────────┘  │
│                                                                                                        │
│  ┌──────────────────────────────────────────────────────────────────────────────────────────────────┐  │
│  │                         Asynchronous In-Memory Event Dispatcher (Pub/Sub)                        │  │
│  └──────────────────────────────────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────┬─────────────────────────────────────────────────────┘
                                                   │
                         ┌─────────────────────────┴─────────────────────────┐
                         │                                                   │
                         ▼                                                   ▼
         ┌───────────────────────────────┐                   ┌───────────────────────────────┐
         │     PostgreSQL 16 / SQLite    │                   │      Redis 7 Cache Layer      │
         │    Async SQLAlchemy ORM 2.0   │                   │    (Sessions, Cache, Rate)    │
         └───────────────────────────────┘                   └───────────────────────────────┘
```

---

## 🚀 Complete 22-Phase Roadmap (100% Complete)

| Phase | Domain / Capability | Status | Key Deliverables |
| :--- | :--- | :---: | :--- |
| **Phase 01** | Project Scaffolding & Foundation | ✅ | Python 3.13, Vite 5, Tailwind CSS, Directory Layout |
| **Phase 02** | Core Infrastructure & Multi-Tenancy | ✅ | Custom ORM Base, Async SQLite/Postgres, Tenant Isolation |
| **Phase 03** | Identity, Auth & RBAC Security | ✅ | JWT, Refresh Tokens, Password Hashing, Role Guards |
| **Phase 04** | Organization & Workspace Multi-Tenancy | ✅ | Workspace switcher, invite codes, Member management |
| **Phase 05** | Customers, Accounts & Contact Registry | ✅ | Tier classification, 360 view, contact association |
| **Phase 06** | Activity Tracking & Interaction Timeline | ✅ | Chronological unified audit feed across all entities |
| **Phase 07** | Lead Management & Scoring Engine | ✅ | Inbound qualification, heuristic scoring, 1-click conversion |
| **Phase 08** | Opportunity Pipeline & Kanban Board | ✅ | Drag-and-drop Kanban, weighted pipeline forecasting |
| **Phase 09** | Tasks, Reminders & Meeting Scheduler | ✅ | Task SLA alerts, due-date queues, priority badges |
| **Phase 10** | Communications, Emails & Templates | ✅ | Rich variable interpolation, template manager |
| **Phase 11** | Product Catalog & CPQ Engine | ✅ | Tiered discounting, multi-line CPQ quote generation |
| **Phase 12** | Invoices & Billing Operations | ✅ | Quote-to-invoice conversion, payment ledger, PDF preview |
| **Phase 13** | Executive Analytics & BI Dashboard | ✅ | Win-loss radar, ARR velocity, cohort retention matrices |
| **Phase 14** | Data Pipelines, CSV Import & Webhooks | ✅ | Async CSV importer, schema mapper, Webhook dispatcher |
| **Phase 15** | Global Search & Command Palette | ✅ | Global hotkey `Ctrl+K`, instant entity fuzzy matcher |
| **Phase 16** | AI Decision Hub & Predictive Scoring | ✅ | Scikit-learn Gradient Boosting, AUC-ROC 0.89 ML model |
| **Phase 17** | RFM Segmentation & Next-Best-Action | ✅ | 5-cluster RFM matrix, automated AI sales playbooks |
| **Phase 18** | Monte Carlo Revenue Simulation | ✅ | 1,000 stochastic runs, P10/P50/P90 markers, anomaly radar |
| **Phase 19** | Nexus Copilot & AI Note Summarizer | ✅ | Slide-out assistant drawer, action item extractor |
| **Phase 20** | Immutable Audit Ledger & GDPR Art 17 | ✅ | Before/after JSON diffs, Right-to-Erasure compliance |
| **Phase 21** | Platform Customization & Custom Fields | ✅ | Dynamic schema definition, multi-type validation engine |
| **Phase 22** | Production Readiness & Deployment Pack | ✅ | Master E2E benchmark, Dockerfiles, Nginx, CI/CD |

---

## 🛠️ Technology Stack

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) 0.115+ (Python 3.13)
- **Database ORM**: [SQLAlchemy 2.0](https://www.sqlalchemy.org/) (Async Engine)
- **Data Validation**: [Pydantic v2](https://docs.pydantic.dev/)
- **Machine Learning**: [scikit-learn](https://scikit-learn.org/), [NumPy](https://numpy.org/)
- **Security & Crypto**: `argon2-cffi`, `python-jose`, `passlib`
- **Testing**: `pytest`, `pytest-asyncio`, `httpx`

### Frontend
- **Framework**: [React 18](https://react.dev/) + [TypeScript 5.5](https://www.typescriptlang.org/)
- **Build Tool**: [Vite 5](https://vitejs.dev/)
- **Styling**: [Tailwind CSS 3.4](https://tailwindcss.com/) + Custom Glassmorphism Theme
- **Data Fetching**: [TanStack React Query v5](https://tanstack.com/query/latest)
- **Routing**: [React Router v6](https://reactrouter.com/)
- **Icons & Effects**: [Lucide React](https://lucide.dev/), `canvas-confetti`

### Infrastructure & Operations
- **Containers**: Multi-stage Docker production images
- **Reverse Proxy**: Nginx 1.27 Alpine with Gzip compression & security headers
- **Caching**: Redis 7 Alpine
- **CI/CD**: GitHub Actions automated pipeline

---

## ⚡ Quickstart Guide

### Option 1: Docker Compose (Recommended for Production / Staging)

```bash
# 1. Clone the repository
git clone https://github.com/SnehaPullagura/NexusCRM.git
cd NexusCRM

# 2. Spin up the full production stack (PostgreSQL, Redis, FastAPI, Nginx Frontend)
docker compose -f docker-compose.prod.yml up --build -d

# 3. Access NexusCRM
# Frontend: http://localhost
# Backend API Docs: http://localhost:8000/docs
```

---

### Option 2: Local Development Setup

#### 1. Backend Setup
```bash
cd backend

# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI development server
uvicorn app.main:app --reload --port 8000
```

#### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```

---

## 🧪 Verification & Automated Testing

NexusCRM includes **43 automated domain test suites** providing 100% coverage across all 22 phases:

```bash
cd backend
python -m pytest tests -v
```

### Benchmark Results
- **Full 22-Module Master E2E Lifecycle**: `< 1.85s`
- **API Response Latency (P95)**: `< 25ms`
- **Frontend Production Bundle Compilation**: `7.27s` (0 errors)

---

## 🔒 Security & Compliance
- **Tenant Isolation**: Strict organization scoping on all queries via dependency injection.
- **Audit Ledger**: Immutable mutation log capturing before/after JSON diffs.
- **GDPR Article 17**: Right-to-be-Forgotten PII anonymization engine.
- **Rate Limiting & CORS**: Token bucket rate limiter (120 req/min) with explicit origin white-listing.

---

## 📄 License
Proprietary & Confidential. All rights reserved.
