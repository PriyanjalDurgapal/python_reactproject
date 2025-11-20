# Dashboard

The dashboard (`/dashboard`) is a client component wrapped in `ProtectedRoute`. It requires authentication via the `AuthProvider`.

## Layout

1. **Header**
   - Shows current workspace (“Publish Dashboard”)
   - Includes Theme toggle + Logout button
2. **Profile + Settings**
   - Card with signature, join date, totals (My posts/Starred)
   - Form for updating name/bio
3. **Feed Controls**
   - Search input
   - Sort dropdown (Newest / Oldest / Most starred)
   - Counter of visible posts
4. **Composer**
   - Title, content, privacy toggle, error display
   - Buttons change text depending on edit/create mode
5. **Tab Strip**
   - Buttons for “My posts”, “Starred”, “Public” rendered on one line
   - Each button displays the count of items derived from the filter
6. **Post List**
   - Represents whichever tab is active
   - Each card shows visibility, timestamp, star button, and edit/delete (for owned posts)

## State Handling

- `fetchPosts` fetches all relevant posts with `visibility=all` and caches them in state.
- Derived arrays (`myPosts`, `starredPosts`, `publicPosts`) reuse memoization to avoid recomputation.
- `activeTab` determines which list is rendered; list updates after every fetch and respects the current sort order.

## Tabs & Filtering

- Tab buttons update `activeTab` only; sorting/search state remains global so you can search once and switch between tabs seamlessly.
- Sorting affects the base `sortedPosts` array; tabs filter that sorted array, ensuring consistent ordering across views.

## Error Handling

- Composer shows error text if the API rejects the payload.
- Feed tab displays context-aware empty states (e.g., “You haven’t starred anything yet”).

## Theming

- Dashboard inherits CSS variables and theme toggle from the layout.
- Buttons and cards use the same palette as landing/auth pages for visual consistency.
