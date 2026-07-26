# Personal Management Dashboard — Backend (Part 1)

Django 5 + DRF backend foundation: authentication, security, and the
database abstraction layer the rest of the product (email builder, AI
content, sending) will build on.

## Quick start

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # fill in real values — see comments in the file
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Celery worker (for Part 3's async email sending / AI jobs):

```bash
celery -A config worker -l info
```

## Architecture

```
config/
  settings/
    base.py       # apps, DRF, JWT, DB engine switch, Redis, Celery, logging
    security.py   # CORS, CSRF, CSP, HSTS, cookies, OWASP hardening
  urls.py          # /api/v1/..., /healthz/..., /api/docs/
  celery.py

apps/
  accounts/        # User, OAuthToken, DeviceSession, AuditLog + Google OAuth flow
    models.py
    oauth.py       # Google authorization-code exchange (server-side only)
    services.py    # AuthService — orchestrates login/session/token logic
    views.py / urls.py / serializers.py / admin.py

  core/            # cross-cutting infrastructure, no business logic
    middleware.py       # request ID, security headers, audit logging
    encryption.py       # Fernet cipher for OAuth tokens at rest
    throttling.py       # burst / sustained / login rate limits
    permissions.py       # RBAC helpers (has_role, IsOwner)
    exceptions.py        # consistent error envelope + 5xx logging
    pagination.py
    health.py            # /healthz/live/, /healthz/ready/
    logging_formatters.py

  db/              # database abstraction — services never import Django ORM
    repositories/
      base.py        # abstract CRUD interface
      postgres.py    # Django ORM implementation
      mongo.py       # mongoengine implementation
    factory.py       # get_repository("user") -> Postgres or Mongo, by env var
```

## Switching database engines

Set `DATABASE_ENGINE=postgres` (Supabase) or `DATABASE_ENGINE=mongo`
(MongoDB Atlas) in `.env`. Services should call `apps.db.factory.get_repository(name)`
rather than importing models/documents directly, so the swap requires no
view or service code changes — only registering the Mongo Document class
in `_MONGO_DOCUMENT_REGISTRY` when you're ready to use it. The `accounts`
app currently ships Postgres models (`apps/accounts/models.py`); a parallel
`apps/accounts/mongo_models.py` can be added later for full Mongo parity.

## Authentication flow (Google OAuth)

1. Frontend sends the user to Google's consent screen directly (public
   `GOOGLE_CLIENT_ID` + `GOOGLE_REDIRECT_URI`, no secret involved).
2. Google redirects back to the frontend with a one-time `code`.
3. Frontend `POST`s `{"code": "..."}` to `/api/v1/auth/google/`.
4. Backend exchanges the code for Google tokens using the **client
   secret** (server-side only), fetches the user's profile, upserts the
   `User` row, encrypts and stores Google's access/refresh tokens
   (`apps.core.encryption.TokenCipher`, Fernet/AES), and issues its own
   JWT access/refresh pair.
5. **Google's refresh token never leaves the backend** — only the
   encrypted copy is persisted, and only Anthropic's own JWT pair is
   returned to the frontend.

## Security checklist implemented in this part

- CSRF protection (Django CSRF middleware + trusted-origins whitelist)
- XSS protection (CSP via django-csp, `X-Content-Type-Options`, template
  auto-escaping)
- SQL injection prevention (Django ORM parameterized queries throughout)
- Secure headers (`SecurityHeadersMiddleware`, HSTS, X-Frame-Options,
  Referrer-Policy, Permissions-Policy)
- Rate limiting (DRF throttle classes: burst/sustained/login scopes)
- JWT rotation + refresh-token blacklisting (SimpleJWT +
  `token_blacklist`)
- Device/session management (`DeviceSession` model, list + revoke +
  revoke-all endpoints)
- Audit logging (`AuditLog` model + `AuditLogMiddleware`, structured JSON
  logs)
- Input validation (DRF serializers on every endpoint)
- Encrypted OAuth token storage (Fernet, key from env, never returned by
  the API)
- Environment-based secret management (`python-decouple`, `.env`, hard
  failure on placeholder secrets in production)
- Role-based access control (`apps.core.permissions.has_role`)
- CORS whitelist (explicit origins, credentials allowed only for them)
- API versioning (`URLPathVersioning`, `/api/v1/...`)
- Structured (JSON) logging
- Health-check endpoints (`/healthz/live/`, `/healthz/ready/`,
  `/healthz/deps/` via django-health-check)
- Brute-force login protection (`django-axes`)

## Key endpoints

| Method | Path                                   | Auth | Description                          |
|--------|-----------------------------------------|------|---------------------------------------|
| POST   | `/api/v1/auth/google/`                  | none | Exchange Google auth code for JWTs    |
| POST   | `/api/v1/auth/token/refresh/`           | none | Rotate refresh token → new access     |
| GET    | `/api/v1/auth/me/`                      | JWT  | Current user profile (includes `google_connected`) |
| PATCH  | `/api/v1/auth/me/`                      | JWT  | Update `full_name` / `avatar_url`     |
| GET    | `/api/v1/auth/sessions/`                | JWT  | List active device sessions           |
| POST   | `/api/v1/auth/sessions/<id>/revoke/`    | JWT  | Revoke one device session             |
| POST   | `/api/v1/auth/logout-all/`              | JWT  | Revoke all sessions                   |
| GET    | `/api/v1/auth/activity/`                | JWT  | Paginated audit trail for the user    |
| GET    | `/api/v1/email-templates/`              | JWT  | Paginated list of the user's saved templates |
| POST   | `/api/v1/email-templates/`              | JWT  | Create a template (`name`, `blocks`)  |
| GET    | `/api/v1/email-templates/<id>/`         | JWT  | Full template, including `blocks`     |
| PATCH  | `/api/v1/email-templates/<id>/`         | JWT  | Partial update (`name` and/or `blocks`) |
| DELETE | `/api/v1/email-templates/<id>/`         | JWT  | Delete a template                     |
| GET    | `/api/v1/email-templates/<id>/render/`  | JWT  | Email-client-safe HTML for a saved template |
| POST   | `/api/v1/email-templates/preview/`      | JWT  | Stateless HTML render of unsaved `{name, blocks}` |
| GET    | `/healthz/live/` `/healthz/ready/`      | none | Liveness / readiness probes           |
| GET    | `/api/docs/`                            | none | Swagger UI (OpenAPI schema)           |

`PATCH /me/` and `GET /activity/` are the Part 2 additions consumed by the
frontend's `features/profile` and `features/activity` modules
respectively. The `/email-templates/...` routes (`apps.email_templates`)
are this part's addition — CRUD is owner-scoped (a user only ever sees
their own templates) and `blocks` is stored as JSON, validated just enough
(each entry needs an `id` and a known `type`) to render safely; the
frontend's own zod schema is the source of truth for the rest of the
shape. `render/` and `preview/` both go through
`apps/email_templates/rendering.py`, a table-based, inline-styled HTML
generator built for email-client compatibility (Outlook/Gmail/Apple Mail),
not just a browser-safe approximation.

## Not included yet (next part)

Groq-powered AI content generation and the "send via user's Gmail" delivery
pipeline still have no backend routes — everything else `INTEGRATION.md`
listed as pending (persistence, CRUD, responsive rendering) is done as of
this part.
