# Personal Management Dashboard (PMD)

PMD is a full-stack personal productivity platform with secure Google authentication, profile/session management, activity tracking, and an email template builder powered by AI-assisted content generation and Gmail delivery.

## Repository Structure

```text
PMD/
├── pmd-backend/   # Django + DRF API, auth/security, email template services
├── pmd-frontend/  # Next.js app, dashboard, email builder, API integrations
└── INTEGRATION.md # High-level integration notes across parts/features
```

## Tech Stack

### Backend (`pmd-backend`)
- Django 5 + Django REST Framework
- JWT authentication (`djangorestframework-simplejwt`)
- PostgreSQL (default) with repository abstraction for Mongo support
- Celery + Redis for async job processing
- Security tooling: CORS, CSP, throttling, login protection (`django-axes`)

### Frontend (`pmd-frontend`)
- Next.js 15 (App Router)
- React 19 + TypeScript
- Tailwind CSS
- TanStack Query for server-state management
- Zustand for client-state management

## Core Features

- Google OAuth login with backend-owned token exchange
- JWT access/refresh authentication flow with rotation/blacklisting
- User profile management and session/device management
- User activity timeline and audit logging
- Email template CRUD with server-rendered email-safe HTML
- AI-assisted email block content generation (Groq-backed)
- Send saved templates through the user’s Gmail account

## Prerequisites

- **Python** 3.11+ (recommended)
- **Node.js** 20+ (required by frontend)
- **npm** 10+ (or compatible)
- **PostgreSQL** database
- **Redis** (for Celery/background tasks)
- Google OAuth credentials
- Groq API key (for AI generation)

## Local Setup

### 1) Clone and enter repo

```bash
git clone <your-fork-or-repo-url>
cd PMD
```

### 2) Backend setup

```bash
cd pmd-backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file in `pmd-backend/` and add required settings (minimum):

- `SECRET_KEY`
- `DEBUG`
- `ALLOWED_HOSTS`
- `DATABASE_URL` (recommended) or `POSTGRES_*` fields
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI`
- `FERNET_SECRET_KEY`
- `GROQ_API_KEY`
- `GROQ_MODEL`
- `REDIS_URL`

Run migrations and start the API:

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Optional Celery worker:

```bash
celery -A config worker -l info
```

### 3) Frontend setup

```bash
cd ../pmd-frontend
npm install
```

Update `pmd-frontend/.env` values for your environment, then run:

```bash
npm run dev
```

Frontend: `http://localhost:3000`  
Backend API: `http://localhost:8000`

## Useful Commands

### Backend

```bash
cd pmd-backend
python manage.py runserver
python manage.py test
```

### Frontend

```bash
cd pmd-frontend
npm run dev
npm run lint
npm run typecheck
npm run build
```

## API and Auth Flow (Summary)

1. Frontend redirects user to Google OAuth consent.
2. Google returns an authorization code to the frontend callback route.
3. Frontend sends the code to backend auth endpoint.
4. Backend exchanges code for Google tokens, stores OAuth data securely, and issues PMD JWT tokens.
5. Frontend uses access token for API calls; refresh flow is handled via refresh token strategy.

Main API base path: `/api/v1/`  
Interactive docs: `/api/docs/`

## Security Highlights

- CSRF/CORS protections and strict origin handling
- Secure headers (including CSP and HSTS controls)
- Request throttling and brute-force login mitigation
- Encrypted storage for OAuth token material
- Structured audit logs and health-check endpoints

## Additional Documentation

- `INTEGRATION.md` — combined backend/frontend integration details
- `pmd-backend/README.md` — backend architecture, security notes, and endpoints

## Current Status

The repository contains integrated backend + frontend functionality for authentication, dashboard/user management, email template workflows, AI generation, and Gmail send operations, with further enhancements expected as development continues.
