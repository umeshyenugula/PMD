/** Base URL the browser calls directly for Bearer-token-authenticated Django endpoints. */
export const DJANGO_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";

/**
 * Base URL the Next.js server (route handlers, middleware) uses to reach
 * Django. Kept separate from the public one since it may point at an
 * internal hostname in Docker/production.
 */
export const DJANGO_SERVER_BASE_URL = process.env.DJANGO_API_BASE_URL ?? DJANGO_API_BASE_URL;

export const REFRESH_COOKIE_NAME = process.env.REFRESH_COOKIE_NAME ?? "pmd_refresh";
