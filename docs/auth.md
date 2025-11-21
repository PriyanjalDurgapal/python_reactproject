# Auth (Sign Up & Sign In)

## Pages

- `/login` (`app/(auth)/login/page.tsx`)
- `/register` (`app/(auth)/register/page.tsx`)

Both are client components inside the `(auth)` subfolder so they can use hooks and stateful UI.

## Common Features

- **Theme Toggle** appears at the top-right of each card, using the same provider as the rest of the app.
- **Password Reveal** buttons allow switching between masked/visible text (`Show`/`Hide`).
- **Error Display** shows API validation failures inside a muted card.
- **Redirects**: after login/registration, users are redirected to `/dashboard` or to the `next` query parameter if present.

## Login Flow

1. User enters email + password.
2. Form submits to `api.login`; on success, `AuthProvider` stores token + profile.
3. Errors (e.g., invalid credentials) surface under the form.

## Registration Flow

1. User provides full name, email, password (min length 6), and optional bio.
2. After successful registration the code automatically logs the user in (reusing the login call).
3. Validation feedback surfaces directly in the form.

## Styling Notes

- Inputs leverage CSS variables to ensure text colors match the current theme.
- Containers use semi-transparent backgrounds with soft drop shadows to maintain the SaaS aesthetic.
