import { apiClient, unwrap } from "@/lib/api/client";
import type { DeviceSession } from "@/features/sessions/types";

export function fetchSessions() {
  return unwrap<DeviceSession[]>(apiClient.get("/auth/sessions/"));
}

export function revokeSession(sessionId: string) {
  return unwrap<{ revoked: boolean }>(apiClient.post(`/auth/sessions/${sessionId}/revoke/`));
}

export function revokeAllSessions() {
  return unwrap<{ revoked: boolean }>(apiClient.post("/auth/logout-all/"));
}
