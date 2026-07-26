import { NextRequest, NextResponse } from "next/server";
import { DJANGO_SERVER_BASE_URL } from "@/lib/api/config";
import { clearRefreshCookie } from "@/lib/api/cookies";

/**
 * POST /api/auth/logout
 *
 * Best-effort revokes the session's device sessions on the backend (if the
 * caller still has a valid access token to prove who they are), then
 * unconditionally clears the local refresh cookie — logout must always
 * succeed from the browser's point of view, even if the backend call fails
 * because the access token had already expired.
 */
export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization");

  if (authHeader) {
    await fetch(`${DJANGO_SERVER_BASE_URL}/auth/logout-all/`, {
      method: "POST",
      headers: { Authorization: authHeader },
      cache: "no-store",
    }).catch(() => {
      // Ignore — we clear the local cookie regardless.
    });
  }

  const response = NextResponse.json({ success: true, data: { revoked: true } });
  clearRefreshCookie(response);
  return response;
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
