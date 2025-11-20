# Profile Management

## API

- **GET `/profile/me`**
  - Returns the authenticated user plus an array of starred post IDs.
- **PATCH `/profile/me`**
  - Accepts `full_name` and/or `bio`.
  - Validation ensures name length and bio limits.

## Dashboard UI

- Located on the left card of the dashboard.
- Displays:
  - User name
  - Member-since date (derived from `created_at`)
  - Bio text
  - Totals for “My posts” and “Starred”
- Update form:
  - Two inputs (name + bio) bound to local state
  - Submission triggers `api.updateProfile`, then `refreshProfile` from `AuthProvider`
  - Success message appears temporarily under the form

## Synchronization

- `AuthProvider` stores profile data. After a save, it refreshes the profile so numbers and tabs update.
- Dashboard counts recalculate via derived `useMemo` hooks.

## UX Copy

- Keep messaging friendly and informal (e.g., “Signed in as”).
- Use inline validations for missing name or bio length issues (handled by FastAPI/Pydantic).
