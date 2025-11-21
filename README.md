# Publish – Private workspaces · Public reach

Publish pairs a FastAPI backend with a Next.js frontend so you can drop quick updates, keep drafts private, and let friends star the posts they enjoy.

## Tech Stack

| Layer        | Technology                                   |
| ------------ | -------------------------------------------- |
| Backend API  | FastAPI, SQLAlchemy, SQLite, JWT             |
| Frontend     | Next.js (App Router), React 19, Tailwind CSS |
| Tooling      | Docker, docker-compose, TypeScript, ESLint   |

## Directory Layout

```
backend/      FastAPI app, database models, services, seed script
frontend/     Next.js app with landing page, auth pages, dashboard
docs/         Wiki-style documentation
docker-compose.yml  Orchestrates backend + frontend containers
```

## Environment Variables

Copy the snippets below (or the `.env.example` files) and customize for your environment.

### Backend `.env`

```env
SECRET_KEY=change-me
DATABASE_URL=sqlite:///backend/app.db
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
ACCESS_TOKEN_EXPIRE_MINUTES=1440
LOG_LEVEL=INFO
```

For Docker, compose still loads `backend/.env`, but the service defines its own `DATABASE_URL=sqlite:////app/data/app.db` + `CORS_ORIGINS=http://localhost:3000,...` environment overrides so containerized runs use the volume-backed SQLite file and trust your browser origin without touching `backend/app.db`.

### Frontend `.env`

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
# Optional: API_SERVER_BASE_URL overrides the base URL used by Next.js server components.
API_SERVER_BASE_URL=http://localhost:8000
```

## Local Development

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000`.

## Seeding Demo Data

```bash
cd backend

# Seed data and start the dev server
python main.py --seed --reload

# Seed only (no server)
python main.py --seed-only
```

Demo user: `demo@publish.app` / `DemoPass123!`

## Docker Usage

```bash
docker compose build
docker compose up
```

Services:
- Backend → http://localhost:8000
- Frontend → http://localhost:3000

SQLite data persists inside the `backend-data` named volume. Compose injects `API_SERVER_BASE_URL=http://backend:8000` so frontend server components call the API through the Docker network while client-side requests keep using `NEXT_PUBLIC_API_BASE_URL` from `.env.local` (`http://localhost:8000`).

## Testing & Linting

Frontend lint:

```bash
cd frontend
npm run lint
```

Backend bytecode check:

```bash
cd backend
python -m compileall .
```

## API Highlights

- `POST /auth/register`, `POST /auth/login` – user management & JWT login.
- `GET/PATCH /profile/me` – profile read/update.
- `GET/POST/PATCH/DELETE /posts` – CRUD with public/private visibility.
- `POST/DELETE /posts/{id}/star` – star/unstar posts and update star counts.

All protected routes require `Authorization: Bearer <token>`.

## Features Recap

- Landing page with hero, highlight cards, sample timeline, and a star-ranked feed.
- Dashboard with:
  - Profile summary/editor.
  - Feed controls (search + sort by newest/oldest/starred).
  - Tabbed sections for “My posts”, “Starred”, and “Public”.
  - CRUD UI for composing, editing, deleting, starring, and toggling privacy.
- Theme toggle with persisted preference across all routes.
- Auth pages with password reveal + theme control.

## Documentation Index

- [Architecture](docs/architecture.md)
- [Home Experience](docs/home.md)
- [Auth (Sign up & Sign in)](docs/auth.md)
- [Profile Management](docs/profile.md)
- [Posts & Stars](docs/posts-and-stars.md)
- [Dashboard](docs/dashboard.md)
- [API Reference](docs/api.md)
- [Operations & Docker](docs/operations.md)
