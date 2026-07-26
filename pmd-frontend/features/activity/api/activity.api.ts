import { apiClient } from "@/lib/api/client";
import type { AuditLogEntry } from "@/features/activity/types";
import type { PaginatedResult } from "@/types/api";

/**
 * GET /api/v1/auth/activity/ — paginated audit trail for the current user.
 *
 * Uses DRF's StandardResultsSetPagination envelope directly
 * (`{success, count, next, previous, results}`) rather than the plain
 * `{success, data}` shape `unwrap()` expects, since paginated list
 * endpoints carry pagination metadata alongside the results.
 */
export async function fetchActivity(page = 1): Promise<PaginatedResult<AuditLogEntry>> {
  const res = await apiClient.get<{
    success: boolean;
    count: number;
    next: string | null;
    previous: string | null;
    results: AuditLogEntry[];
  }>("/auth/activity/", { params: { page } });

  const { count, next, previous, results } = res.data;
  return { count, next, previous, results };
}
