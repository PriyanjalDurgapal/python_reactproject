# Home Experience

The landing page (`app/page.tsx`) introduces Publish as a minimal micro-posting feed. It is a server component that fetches the top public posts sorted by star count.

## Layout

1. **Header**
   - Branding (“Publish” + tagline “Everyday posts”)
   - Theme toggle (synced with global state)
   - “Sign in” and “Join free” buttons

2. **Hero Card**
   - Short copy explaining the product
   - Key metrics (people writing, posts per day, percentage of private posts)
   - CTA buttons (“Create account”, “Try the dashboard”)

3. **Sample Timeline**
   - Hard-coded “blips” illustrating typical posts
   - Helps visitors understand tone and length expected on Publish

4. **Feature Grid**
   - Cards for “Write fast”, “Toggle privacy”, “Star favorites”, “Search + filters”
   - Each feature uses a Lucide icon for visual clarity

5. **Public Feed**
   - Server-side fetch of `/posts?visibility=public`
   - Sorted by `star_count` descending; displays star totals under each card

## Theming

- Uses the same CSS variables and theme provider as the rest of the app.
- Because the page is server-rendered, it reads the theme from `data-theme` set by the inline script in `app/layout.tsx`, preventing flashes.
