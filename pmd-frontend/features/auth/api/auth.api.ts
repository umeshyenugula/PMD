import { apiClient, extractErrorMessage, unwrap } from "@/lib/api/client";
import type { AuthUser, GoogleExchangeResult, RefreshResult, UpdateProfileInput } from "@/features/auth/types";
import type { ApiEnvelope } from "@/types/api";

async function postBff<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  const envelope = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!res.ok || !envelope?.success) {
    const detail = envelope && !envelope.success ? envelope.error.detail : "Something went wrong.";
    throw new Error(typeof detail === "string" ? detail : "Something went wrong.");
  }
  return envelope.data;
}

/** Exchanges the one-time Google authorization code for a session. */
export function exchangeGoogleCode(code: string) {
  return postBff<GoogleExchangeResult>("/api/auth/google", { body: JSON.stringify({ code }) });
}

/** Silently mints a fresh access token from the httpOnly refresh cookie. */
export function refreshSession() {
  return postBff<RefreshResult>("/api/auth/refresh");
}

/** Revokes the session on the backend (best-effort) and clears the refresh cookie. */
export function logout(accessToken: string | null) {
  return postBff<{ revoked: boolean }>("/api/auth/logout", {
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  });
}

/** GET /api/v1/auth/me/ — called directly against Django with the in-memory access token. */
export function fetchCurrentUser() {
  return unwrap<AuthUser>(apiClient.get("/auth/me/"));
}

/** PATCH /api/v1/auth/me/ — updates the self-editable profile subset. */
export function updateProfile(payload: UpdateProfileInput) {
  return unwrap<AuthUser>(apiClient.patch("/auth/me/", payload));
}

export { extractErrorMessage };
