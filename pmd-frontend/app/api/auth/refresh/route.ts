import { NextRequest, NextResponse } from "next/server";
import { DJANGO_SERVER_BASE_URL, REFRESH_COOKIE_NAME } from "@/lib/api/config";
import { clearRefreshCookie, setRefreshCookie } from "@/lib/api/cookies";
import type { ApiEnvelope } from "@/types/api";

interface DjangoRefreshPair {
  access: string;
  refresh: string;
}

/**
 * POST /api/auth/refresh
 *
 * Reads the httpOnly refresh cookie, rotates it against Django
 * (ROTATE_REFRESH_TOKENS + BLACKLIST_AFTER_ROTATION are on server-side),
 * and returns only the new access token to the caller. Called on app
 * bootstrap (to silently restore a session after a page reload) and by
 * the axios response interceptor after a 401.
 */
export async function POST(request: NextRequest) {
  const refreshToken = request.cookies.get(REFRESH_COOKIE_NAME)?.value;

  if (!refreshToken) {
    return NextResponse.json(
      { success: false, error: { detail: "No active session.", status_code: 401 } },
      { status: 401 }
    );
  }

  const djangoRes = await fetch(`${DJANGO_SERVER_BASE_URL}/auth/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: refreshToken }),
    cache: "no-store",
  }).catch(() => null);

  if (!djangoRes) {
    const response = NextResponse.json(
      { success: false, error: { detail: "Authentication service is unavailable.", status_code: 503 } },
      { status: 503 }
    );
    clearRefreshCookie(response);
    return response;
  }

  const envelope = (await djangoRes.json()) as ApiEnvelope<DjangoRefreshPair>;

  if (!djangoRes.ok || !envelope.success) {
    const response = NextResponse.json(envelope, { status: djangoRes.status });
    // The refresh token is expired, blacklisted, or invalid — clear it so
    // we don't keep retrying with a dead cookie.
    clearRefreshCookie(response);
    return response;
  }

  const response = NextResponse.json({ success: true, data: { access: envelope.data.access } });
  setRefreshCookie(response, envelope.data.refresh);
  return response;
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
