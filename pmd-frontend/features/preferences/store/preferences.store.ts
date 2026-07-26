import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { PreferencesFormValues } from "@/features/preferences/schemas/preferences.schema";

interface PreferencesState extends PreferencesFormValues {
  setPreferences: (prefs: PreferencesFormValues) => void;
}

const defaults: PreferencesFormValues = {
  compactSidebar: false,
  reduceMotion: false,
  theme: "system",
  language: "en",
  timezone: "UTC",
};

/**
 * Unlike the auth store, this is safe to persist: it holds only UI display
 * preferences, never tokens or personal data.
 */
export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      ...defaults,
      setPreferences: (prefs) => set(prefs),
    }),
    {
      name: "pmd-preferences",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
