export const LANGUAGE_OPTIONS = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
  { value: "hi", label: "हिन्दी" },
  { value: "pt", label: "Português" },
  { value: "ja", label: "日本語" },
] as const;

const FALLBACK_TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Moscow",
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
];

/**
 * Returns the list of IANA timezone names to offer in the Preferences
 * form. Prefers the runtime's full list (Intl.supportedValuesOf) where
 * available and falls back to a short curated list on older engines.
 */
export function getTimezoneOptions(): string[] {
  try {
    const supportedValuesOf = (Intl as unknown as { supportedValuesOf?: (key: string) => string[] })
      .supportedValuesOf;
    if (supportedValuesOf) {
      return supportedValuesOf("timeZone");
    }
  } catch {
    // fall through to the static list below
  }
  return FALLBACK_TIMEZONES;
}
