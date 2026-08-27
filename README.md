# NexusCRM 🚀
### Intelligent Customer Relationship & Revenue Operations Platform

[![Python](https://img.shields.io/badge/Python-3.13+-3776AB?style=flat&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4+-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-336791?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org)

---

## 🌟 Overview

**NexusCRM** is an enterprise-grade, multi-tenant Customer Relationship Management and Revenue Operations SaaS platform. It connects traditional sales operations (leads, deals, contacts, accounts) with an **event-driven Customer Journey Intelligence engine**, **deterministic & predictive customer health analytics**, and **embedded AI/ML decision support**.

---

## 🏗️ Architecture Highlights

- **Modular Monolith**: High-cohesion, loosely coupled business domains (`identity`, `organizations`, `customers`, `leads`, `opportunities`, `activities`, `quotes`, `invoices`, `analytics`, `ai`).
- **Unified Activity & Customer Journey**: All customer touchpoints (calls, emails, meetings, tasks, stage transitions) flow through a shared activity model and immutable journey event stream.
- **Tenant Isolation**: Strict organization-scoped row-level data isolation enforced in repository layers.
- **Explainable AI/ML Layer**: Lead scoring, churn risk classification, customer segmentation, and next-best-action recommendations driven by scikit-learn.
- **API First**: Clean RESTful API adhering to strict response contracts, centralized error handling, and OpenAPI specifications.

---

## 📂 Project Structure

```text
NexusCRM/
├── backend/                  # FastAPI backend application
│   ├── app/
│   │   ├── api/              # API router & dependency injection
│   │   ├── core/             # Config, database, security, logging, exceptions
│   │   ├── modules/          # Business domains (identity, customers, etc.)
│   │   ├── shared/           # Common models, schemas, repository, events, pagination
│   │   └── main.py           # Application entrypoint
│   ├── tests/                # Backend unit & integration tests
│   └── requirements.txt      # Python dependencies
│
├── frontend/                 # React 19 + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── app/              # Query providers, contexts
│   │   ├── components/       # Reusable UI primitives (cards, tables, badges, modals)
│   │   ├── features/         # Domain UI features (dashboard, customers, leads, etc.)
│   │   ├── layouts/          # Responsive App & Auth layouts
│   │   ├── services/         # API client & HTTP interceptors
│   │   └── types/            # Shared TypeScript contracts
│   └── package.json
│
├── ai/                       # Machine learning pipelines & trained models
├── data/                     # Data pipelines (raw, processed, exports)
├── infrastructure/           # Dockerfiles, compose, Nginx configs
├── docs/                     # Architecture & design specifications
├── NEXUSCRM_HANDOVER.md      # Master handover document & single source of truth
└── docker-compose.yml        # Multi-container local development
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.13+
- Node.js 20+ & npm
- Docker & Docker Compose (optional for full containerization)

### 1. Backend Setup
```bash
cd backend
python -m venv .venv
# On Windows:
.venv\Scripts\activate
# On Linux/macOS:
source .venv/bin/activate

pip install -r requirements.txt
cp ../.env.example .env
uvicorn app.main:app --reload --port 8000
```
Backend API will run at: `http://localhost:8000` (Swagger UI at `/docs`).

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend Web UI will run at: `http://localhost:5173`.

### 3. Run with Docker Compose
```bash
docker-compose up --build
```

---

## 🧪 Testing

```bash
# Run backend test suite
cd backend
pytest -v
```

---

## 📜 License
Original implementation and intellectual property owned by the project creator.
