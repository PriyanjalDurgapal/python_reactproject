# Operations

## Local Development

1. **Backend**
   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```
2. **Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Visit `http://localhost:3000`.

## Docker

```bash
docker compose build
docker compose up
```

- Backend exposed on port 8000
- Frontend exposed on port 3000
- Compose loads `backend/.env`, then overrides `DATABASE_URL`/`CORS_ORIGINS` via service-level environment vars so the backend writes to `/app/data/app.db` (the `backend-data` volume) and trusts host-browser origins.
- The frontend container loads `.env.local`, and Compose injects `API_SERVER_BASE_URL=http://backend:8000` so browser requests stay on `http://localhost:8000` while server components hit the backend over Docker networking.

### Resetting the Database

```bash
docker compose down
docker volume rm task-tracker_backend-data
docker compose up
```

## Seeding

```bash
cd backend
python main.py --seed-only
# or
python main.py --seed --reload
```

Seeds the demo user `demo@publish.app / DemoPass123!` and sample posts.

## Testing & QA

- Frontend lint: `npm run lint`
- Backend bytecode check: `python -m compileall .`
- Health check: `curl http://localhost:8000/health`

## Logging & Error Handling

- FastAPI config now initializes structured console logging at startup. Auth, profile, and posts routes log key events (success, validation failures, DB errors).
- Any SQLAlchemy/DB interaction is wrapped in try/except with rollbacks, so diagnostics appear in container logs without leaking internals to clients.
- Global exception handlers capture validation errors (422) and unexpected crashes (500) with sanitized responses. Tail the backend container (`docker compose logs -f backend`) to monitor production-style output.

## Troubleshooting

| Issue | Fix |
| ----- | ---- |
| Theme flicker between routes | Ensure inline script in `app/layout.tsx` is intact. |
| “password cannot be longer than 72 bytes” | PBKDF2 hashing is already in place; ensure dependencies installed. |
| CORS errors | Update `CORS_ORIGINS` in backend `.env`. |
| Docker compose warning about `version` | Removed in latest file; ensure you're using the current compose file. |
| Next.js build error about headers | Use the `Headers` API with `.set` (already implemented in `lib/api.ts`). |
