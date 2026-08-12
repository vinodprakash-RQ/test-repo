# Clearlist

A small full-stack todo app with a Next.js frontend, FastAPI backend, and PostgreSQL persistence.

## Architecture

```text
Browser → Next.js (localhost:3000) → FastAPI (localhost:8000) → PostgreSQL (localhost:5432)
```

The browser calls the Python API directly. FastAPI validates requests and SQLAlchemy stores todos in PostgreSQL.

## Prerequisites

- Node.js 20+
- Python 3.11+
- Docker Desktop (recommended for PostgreSQL), or a local PostgreSQL instance

## Run locally

1. Start PostgreSQL:

   ```bash
   docker compose up -d postgres
   ```

2. Set up the Python API:

   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate       # Windows: .venv\\Scripts\\activate
   pip install -r requirements.txt
   cp .env.example .env
   uvicorn app.main:app --reload --port 8000
   ```

   The API creates the `todos` table on startup. For production, replace this with versioned migrations.

3. In a second terminal, configure and start Next.js from the project root:

   ```bash
   cp .env.local.example .env.local
   npm install
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

FastAPI's interactive API documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs).

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Check API and database connectivity |
| `GET` | `/api/todos` | List todos |
| `POST` | `/api/todos` | Create a todo with `{ "title": "..." }` |
| `PATCH` | `/api/todos/{id}` | Update `title` and/or `completed` |
| `DELETE` | `/api/todos/{id}` | Delete a todo |

## Environment variables

Backend variables live in `backend/.env`:

- `DATABASE_URL`: SQLAlchemy PostgreSQL connection URL
- `CORS_ORIGINS`: comma-separated frontend origins

Frontend variables live in `.env.local`:

- `NEXT_PUBLIC_API_URL`: URL of the FastAPI service
