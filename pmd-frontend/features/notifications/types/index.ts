/**
 * UI-only shape for now — there is no notifications backend yet. Once one
 * exists, this type should mirror its serializer and the store below should
 * be replaced with a TanStack Query-backed feature (see features/activity
 * for the pattern to follow).
 */
export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  read: boolean;
  created_at: string;
}
