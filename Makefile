.PHONY: all help install dev dev-backend dev-frontend test build lint clean docker-up docker-down seed

help:
	@echo "NexusCRM Enterprise — Developer Automation Commands"
	@echo "====================================================="
	@echo "  make install       Install dependencies for backend and frontend"
	@echo "  make dev           Run both backend and frontend servers in development mode"
	@echo "  make dev-backend   Run FastAPI development server (port 8000)"
	@echo "  make dev-frontend  Run Vite React development server (port 5173)"
	@echo "  make test          Execute all 43 backend domain test suites"
	@echo "  make build         Compile production bundles (frontend & Docker)"
	@echo "  make docker-up     Start production stack with Docker Compose"
	@echo "  make docker-down   Stop Docker Compose containers"
	@echo "  make seed          Seed realistic demo data into CRM database"
	@echo "  make clean         Clean cache and build artifacts"

install:
	cd backend && pip install -r requirements.txt
	cd frontend && npm install

dev:
	python run.py --all

dev-backend:
	cd backend && python -m uvicorn app.main:app --reload --port 8000

dev-frontend:
	cd frontend && npm run dev

test:
	cd backend && python -m pytest tests -v

build:
	cd frontend && npm run build

docker-up:
	docker compose -f docker-compose.yml up --build -d

docker-down:
	docker compose -f docker-compose.yml down

seed:
	python scripts/seed_demo_data.py

clean:
	rm -rf backend/.pytest_cache frontend/dist backend/__pycache__
