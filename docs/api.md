# API Reference

Base URL defaults to `http://localhost:8000`. All JSON responses follow the Pydantic schemas defined in `backend/schemas`.

## Auth

### POST `/auth/register`

**Request**
```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "Secret123!",
    "full_name": "Alice Doe",
    "bio": "Writing quick updates"
  }'
```

**Response**
```json
{
  "id": 5,
  "email": "alice@example.com",
  "full_name": "Alice Doe",
  "bio": "Writing quick updates",
  "created_at": "2025-11-20T10:15:00.000Z"
}
```

Errors: `400 Email already registered`

### POST `/auth/login`

**Request**
```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d 'username=alice@example.com&password=Secret123!'
```

**Response**
```json
{
  "access_token": "eyJhbGciOi...",
  "token_type": "bearer",
  "user": {
    "id": 5,
    "email": "alice@example.com",
    "full_name": "Alice Doe",
    "bio": "Writing quick updates",
    "created_at": "2025-11-20T10:15:00.000Z"
  }
}
```

Use `Authorization: Bearer <token>` for protected routes.

## Profile

### GET `/profile/me`

```bash
curl http://localhost:8000/profile/me \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "user": { "...": "..." },
  "starred_post_ids": [1, 4, 7]
}
```

### PATCH `/profile/me`

```bash
curl -X PATCH http://localhost:8000/profile/me \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "full_name": "Alice Updated", "bio": "Casual notes" }'
```

Response mirrors `GET /profile/me`.

## Posts

### GET `/posts`

```bash
curl "http://localhost:8000/posts?visibility=all&search=coffee" \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "items": [
    {
      "id": 12,
      "title": "Cold brew thoughts",
      "content": "Espresso count: 2...",
      "is_private": false,
      "owner_id": 5,
      "star_count": 7,
      "created_at": "...",
      "updated_at": "...",
      "owner": {
        "id": 5,
        "full_name": "Alice Doe",
        "email": "alice@example.com"
      },
      "is_starred": true
    }
  ],
  "total": 1
}
```

Supported query params:

- `search`
- `visibility`: `all|public|private|mine`
- `starred_only`: `true|false`

### POST `/posts`

```bash
curl -X POST http://localhost:8000/posts \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "title": "Idea dump", "content": "Drafting jokes", "is_private": true }'
```

Response: created post object.

### PATCH `/posts/{id}`

```bash
curl -X PATCH http://localhost:8000/posts/12 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "is_private": false }'
```

### DELETE `/posts/{id}`

```bash
curl -X DELETE http://localhost:8000/posts/12 \
  -H "Authorization: Bearer $TOKEN"
```

Returns HTTP 204 on success.

### GET `/posts/{id}`

```bash
curl http://localhost:8000/posts/12 \
  -H "Authorization: Bearer $TOKEN"
```

Returns the post if authorized.

## Starring

### POST `/posts/{id}/star`

```bash
curl -X POST http://localhost:8000/posts/12/star \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "post": { "...": "..." },
  "starred": true
}
```

### DELETE `/posts/{id}/star`

```bash
curl -X DELETE http://localhost:8000/posts/12/star \
  -H "Authorization: Bearer $TOKEN"
```

Response:
```json
{
  "post": { "...": "..." },
  "starred": false
}
```

## Status

### GET `/health`

- Returns `{ "status": "ok" }`
- Useful for liveness probes.
