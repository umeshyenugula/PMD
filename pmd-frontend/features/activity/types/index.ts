/** Mirrors apps/accounts/serializers.py::AuditLogSerializer */
export interface AuditLogEntry {
  id: string;
  action: string;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
}
