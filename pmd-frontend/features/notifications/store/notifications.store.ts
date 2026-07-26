import { create } from "zustand";
import type { NotificationItem } from "@/features/notifications/types";

/**
 * Placeholder local-only store. There is no notifications backend yet
 * (no model, no endpoint) — this exists purely so the bell icon / dropdown
 * UI has something real to render and toggle. Swap `seedNotifications` for
 * a TanStack Query-backed fetch once a real API exists, following the
 * pattern in features/activity.
 */
function seedNotifications(): NotificationItem[] {
  const now = Date.now();
  return [
    {
      id: "seed-1",
      title: "Welcome to your dashboard",
      description: "This is a placeholder notification — real ones will arrive here once the backend ships.",
      read: false,
      created_at: new Date(now - 5 * 60 * 1000).toISOString(),
    },
    {
      id: "seed-2",
      title: "Security tip",
      description: "Review your active sessions from time to time in Settings → Sessions.",
      read: false,
      created_at: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

interface NotificationsState {
  notifications: NotificationItem[];
  initializeNotifications: () => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
}

export const useNotificationsStore = create<NotificationsState>((set) => ({
  notifications: [],
  initializeNotifications: () =>
    set((state) => (state.notifications.length > 0 ? state : { notifications: seedNotifications() })),
  markAsRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    })),
  markAllAsRead: () =>
    set((state) => ({ notifications: state.notifications.map((n) => ({ ...n, read: true })) })),
}));
