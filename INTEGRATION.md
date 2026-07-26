# Personal Management Dashboard — Combined (Parts 1–4b)

This is the merged, wired-together state of the project:

- **`pmd-backend/`** — Django 5 + DRF. Part 1 (auth, security, DB
  abstraction) + Part 2 additions (`PATCH /me/`, `GET /activity/`) +
  Part 4a (`apps.email_templates`: persistence, CRUD, responsive
  HTML rendering) + Part 4b (Groq AI content generation, Gmail send).
- **`pmd-frontend/`** — Next.js 15. Part 1 (Google OAuth login) rebuilt
  into Part 2's feature-based architecture (dashboard, sessions, profile,
  activity, preferences, notifications) + Part 3 (email builder UI) +
  Part 4a (email builder wired to the real backend instead of its mock) +
  Part 4b ("Generate with AI" on block copy, "Send" via Gmail).

## How the two sides connect

**Auth flow (Part 1):**
`app/(auth)/login` → Google consent screen → `app/(auth)/auth/callback`
→ `POST /api/auth/google` (Next.js route handler) → Django
`POST /api/v1/auth/google/` → Django returns `{access, refresh, user}` →
the route handler splits the pair: `refresh` goes into an httpOnly
`pmd_refresh` cookie, only `access` + `user` go to the browser. Django's
own refresh-rotation and blacklisting (`ROTATE_REFRESH_TOKENS` /
`BLACKLIST_AFTER_ROTATION`) back the `/api/auth/refresh` proxy route that
the axios interceptor calls on a 401.

**Data calls (Parts 1–2):** the browser calls Django directly with
`Authorization: Bearer <access>` for `/auth/me/`, `/auth/sessions/`,
`/auth/activity/`, etc.

**Preferences & notifications (Part 2):** client-only (zustand,
persisted to localStorage) — no backend model for either, none expected.

**Email builder (Parts 3 + 4a):** now fully wired end-to-end.
`apps.email_templates` (new Django app) provides owner-scoped CRUD
(`/api/v1/email-templates/...`) plus two rendering routes: `render/` for
a saved template and `preview/` for stateless, unsaved-blocks rendering.
`apps/email_templates/rendering.py` turns the block tree into a
table-based, inline-styled, media-query-responsive HTML document —
built for actual email clients (Outlook/Gmail/Apple Mail), not just a
browser preview.

On the frontend, `features/email-builder/api/email-builder.api.ts` no
longer holds an in-memory mock — every function now calls through
`apiClient` + `unwrap<T>()` (or the raw pagination envelope, matching
`features/activity`'s pattern), with a small adapter converting Django's
snake_case (`created_at`, `block_count`, ...) to the feature's existing
camelCase domain type so the store/canvas/schema needed no changes.
Two behavioral fixes came with the wiring:
- **Save logic**: the old mock always "created"; the real backend
  distinguishes create vs. update by whether the template still carries
  its client-generated `tpl_...` placeholder id
  (`isUnsavedTemplateId` in `use-email-templates.ts`). First save
  → `POST`; every save after → `PATCH`. `builder.store.ts` gained a
  `syncPersisted` action so the store adopts the server-assigned id
  right after the first save without resetting undo history.
- **Preview dialog**: previously rendered blocks client-side via
  `BlockRenderer` with a disclaimer that "real" rendering was a later
  chapter. It now calls `POST /email-templates/preview/` and shows the
  actual server-rendered HTML in a sandboxed iframe.

**Env alignment:** `pmd-backend/.env.example` now leads with `DATABASE_URL`
(Supabase's connection-string format) plus `GROQ_API_KEY`/`GROQ_MODEL` for
Part 4b (see below); `pmd-frontend/.env.example` is unchanged — the new
endpoints ride the same `apiClient` base URL as everything else.

## Part 4b — AI content generation + Gmail send

Both items INTEGRATION.md previously listed as pending are now wired end-to-end:

**AI content generation.** `apps/email_templates/services/ai_content.py`
(`GroqContentService`) calls Groq's OpenAI-compatible chat completions
endpoint directly via `requests` — same "talk to the provider's REST API
with `requests`, no SDK" approach `apps.accounts.oauth` already used for
Google. `POST /api/v1/email-templates/ai/generate/` takes
`{block_type, prompt, tone}` and returns `{content}`; it's stateless like
`preview/`, so nothing is persisted until the user saves. On the frontend,
`AIGenerateButton` (`features/email-builder/components/property-fields/`)
opens a small dialog for the prompt + tone and drops the result straight
into the block's text/label field; it's wired into the text, heading, and
button property panels.

**Gmail send.** `apps/email_templates/services/gmail_send.py`
(`GmailSendService`) finally uses the `gmail.send`-scoped, encrypted
`OAuthToken` that's existed since Part 1: it refreshes the access token if
it's near expiry (via `apps.accounts.oauth.google_oauth_service`), builds a
MIME message from the same `render_template_html()` output the render/
preview endpoints use, and posts it to Gmail's `users.messages.send` REST
endpoint. `POST /api/v1/email-templates/<id>/send/` takes `{to, subject}`,
requires an already-saved template, and logs an `AuditLog` entry
(`email_template.send`) on success. `AuthService._store_oauth_token` now
also persists the granted `scope` string from Google's token response, so
future scope checks have something to check against. On the frontend, the
builder toolbar's new **Send** button (disabled until the template is
saved and has no unsaved edits) opens `SendEmailDialog`.

## Database connection

`pmd-backend` now reads a single Supabase connection string via
`DATABASE_URL` (parsed with `dj-database-url`) — copy it from the Supabase
dashboard: *Project Settings → Database → Connection string → URI*. Use the
**Direct connection** URI (port 5432), not the Transaction pooler (port
6543): Django's persistent connections (`CONN_MAX_AGE=60`) don't play well
with transaction-mode pooling. Discrete `POSTGRES_*` fields still work as a
fallback if `DATABASE_URL` isn't set. Note that Supabase's anon/service_role
API keys are unrelated to this — they authenticate Supabase's REST/Auth/
Storage APIs, not a direct Postgres wire-protocol connection, which uses
the DB password embedded in the URI instead. `SUPABASE_URL` /
`SUPABASE_SERVICE_ROLE_KEY` are available as settings for if/when the app
needs the Supabase client for something other than the DB (Storage,
Realtime), but nothing currently uses them.

## Verified, not just assumed

- Every Python file in `pmd-backend`, including the new AI-generate/send
  views and services, passes `python -m py_compile`.
- Frontend changes are confined to the email-builder feature (api client,
  hooks, toolbar, property panels, two new dialog components) — no other
  feature touched.

## Running it locally

```bash
# backend
cd pmd-backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in real Google OAuth + Fernet key + DATABASE_URL + GROQ_API_KEY
python manage.py makemigrations email_templates   # new app, no migration committed yet
python manage.py migrate
python manage.py runserver   # :8000

# frontend
cd pmd-frontend
cp .env.example .env.local   # defaults already match the backend above
npm install
npm run dev   # :3000
```
