# Posts & Stars

## Creating Posts

- Composer appears on the dashboard (“Create a post”).
- Fields:
  - Title (required, min length 3)
  - Content (textarea)
  - Privacy checkbox (“Private post”)
- Submission:
  - If `id` is null → `api.createPost`
  - If editing → `api.updatePost`
  - After save, the form resets and the feed refreshes

## Editing & Deleting

- Posts owned by the current user display “Edit” and “Delete” buttons.
- Edit button populates the form with the post data and shows a “Cancel edit” link.
- Delete prompts the user (`window.confirm`) before calling `api.deletePost`.

## Privacy

- Public posts are visible to everyone (including unauthenticated users via landing page).
- Private posts only appear in the owner’s feeds; API enforces owner checks.
- Dashboard tabs respect privacy: “Public” tab shows only `is_private === false`.

## Starring

- Each card shows a star button with the current count.
- Clicking toggles between `api.starPost` and `api.unstarPost`.
- Totals update immediately after the API call via `fetchPosts`.
- Landing page fetch sorts public posts by `star_count` descending to highlight popular content.

## Sorting & Search

- Dashboard feed controls offer:
  - Search input (filters title + content server-side)
  - Sort dropdown (“Newest”, “Oldest”, “Most starred”)
  - Post counters for each tab

## Tabs

- “My posts” – everything authored by the user (private + public)
- “Starred” – posts the user starred (including other users’ public posts)
- “Public” – latest public posts regardless of owner
- Tabs are rendered in a single row; clicking updates the visible list while counts remain inline.
