/** Coarse "3h ago" style relative time — used by sessions and activity lists. */
export function formatRelative(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.round(days / 30);
  return `${months}mo ago`;
}

/**
 * Locale/timezone-aware absolute date formatting. Reads its locale and
 * timeZone from the user's saved preferences so "member since" dates,
 * activity timestamps, etc. respect the Preferences module's Language
 * and Timezone settings instead of always using the browser default.
 */
export function formatDateTime(
  iso: string,
  { locale, timeZone }: { locale?: string; timeZone?: string } = {}
): string {
  try {
    return new Intl.DateTimeFormat(locale || undefined, {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timeZone || undefined,
    }).format(new Date(iso));
  } catch {
    // Falls back gracefully if the stored timezone/locale ever becomes invalid.
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
  }
}

export function formatDate(iso: string, { locale, timeZone }: { locale?: string; timeZone?: string } = {}): string {
  try {
    return new Intl.DateTimeFormat(locale || undefined, { dateStyle: "long", timeZone: timeZone || undefined }).format(
      new Date(iso)
    );
  } catch {
    return new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date(iso));
  }
}
