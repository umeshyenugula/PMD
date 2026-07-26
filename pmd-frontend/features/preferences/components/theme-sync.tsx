"use client";

import { useEffect } from "react";
import { usePreferencesStore } from "@/features/preferences/store/preferences.store";

/**
 * Applies the saved theme preference to `<html>` (the `dark` class Tailwind's
 * `darkMode: ["class"]` strategy reads) and keeps it in sync with the OS
 * setting when the user has chosen "system". A blocking inline script in
 * app/layout.tsx handles the very first paint so there's no light-mode flash
 * before this effect runs; this component takes over for anything after
 * hydration, including live changes made in the Preferences form.
 */
export function ThemeSync() {
  const theme = usePreferencesStore((state) => state.theme);

  useEffect(() => {
    const root = document.documentElement;

    function applyResolved(prefersDark: boolean) {
      root.classList.toggle("dark", theme === "dark" || (theme === "system" && prefersDark));
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    applyResolved(media.matches);

    if (theme !== "system") return;

    const listener = (event: MediaQueryListEvent) => applyResolved(event.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [theme]);

  return null;
}
