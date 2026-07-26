import { z } from "zod";

export const themeOptions = ["light", "dark", "system"] as const;

export const preferencesSchema = z.object({
  compactSidebar: z.boolean(),
  reduceMotion: z.boolean(),
  theme: z.enum(themeOptions),
  language: z.string().min(2),
  timezone: z.string().min(1),
});

export type PreferencesFormValues = z.infer<typeof preferencesSchema>;
export type ThemePreference = (typeof themeOptions)[number];
