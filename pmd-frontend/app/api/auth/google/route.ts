import { NextRequest, NextResponse } from "next/server";
import { DJANGO_SERVER_BASE_URL } from "@/lib/api/config";
import { setRefreshCookie } from "@/lib/api/cookies";
import type { ApiEnvelope } from "@/types/api";
import type { AuthUser } from "@/features/auth/types";

interface DjangoTokenPair {
  access: string;
  refresh: string;
  user: AuthUser;
}

/**
 * POST /api/auth/google
 *
 * This is the ONLY place Django's raw refresh token is ever seen by the
 * Next.js layer. It never reaches client-side JavaScript: we split the
 * pair here, store the refresh token in an httpOnly cookie, and forward
 * only the access token + user profile to the browser.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const code = body?.code;

  if (!code || typeof code !== "string") {
    return NextResponse.json(
      { success: false, error: { detail: "Missing authorization code.", status_code: 400 } },
      { status: 400 }
    );
  }

  const djangoRes = await fetch(`${DJANGO_SERVER_BASE_URL}/auth/google/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
    cache: "no-store",
  });

  const envelope = (await djangoRes.json()) as ApiEnvelope<DjangoTokenPair>;

  if (!djangoRes.ok || !envelope.success) {
    return NextResponse.json(envelope, { status: djangoRes.status });
  }

  const { access, refresh, user } = envelope.data;

  const response = NextResponse.json({ success: true, data: { access, user } });
  setRefreshCookie(response, refresh);
  return response;
}

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
