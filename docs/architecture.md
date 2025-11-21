# Architecture

## Backend

- **Framework**: FastAPI
- **Persistence**: SQLite via SQLAlchemy ORM
- **Authentication**: OAuth2 password flow – JWT tokens signed with `python-jose`; passwords hashed with PBKDF2 (Passlib).
- **Structure**:
  - `routers/` – `auth.py`, `profile.py`, `posts.py`
  - `services/posts.py` – filtering logic, star/unstar handling
  - `schemas/` – Pydantic models grouped by domain (auth, post, user)
  - `settings/` – environment config, logging setup, automatic SQLite creation
  - `seed.py` – demo data insertion (user + sample posts)

### Data Model

| Table     | Key Columns                                      | Notes                                         |
| --------- | ------------------------------------------------ | --------------------------------------------- |
| `users`   | `email`, `full_name`, `bio`, `hashed_password`   | Unique email; timestamps for auditing         |
| `posts`   | `title`, `content`, `is_private`, `star_count`   | `owner_id` FK to users; auto timestamps       |
| `post_stars` | `user_id`, `post_id`                         | Unique constraint to prevent duplicate stars  |

### Request Lifecycle

1. Frontend fetches data via `api.ts`, attaching `Authorization: Bearer <token>` when authenticated.
2. FastAPI dependencies validate tokens (`dependencies.get_current_user`).
3. Routers call `services.posts` utilities to load/filter posts, ensuring privacy rules.

## Frontend

- **Framework**: Next.js 16 (App Router), React 19, Tailwind CSS (via CSS custom properties).
- **State**:
  - `AuthProvider` – stores JWT + profile data, handles login/register/logout.
  - `ThemeProvider` – persists theme preference to localStorage, syncs via inline hydration script.
- **Pages**:
  - `/` – Landing page (server component fetching top public posts)
  - `/login`, `/register` – Client components with password toggles + theme button
  - `/dashboard` – Client component gated by `ProtectedRoute`; includes composer, tabs, filters

### Theming

- Colors defined in `app/globals.css` as CSS variables.
- `ThemeProvider` updates `document.documentElement.dataset.theme`.
- Layout injects a script to set the theme before hydration and prevents flashing.

### Networking

- `frontend/lib/api.ts` centralizes fetch logic with JSON parsing and typed responses.
- Environment variable `NEXT_PUBLIC_API_BASE_URL` controls the backend origin.
