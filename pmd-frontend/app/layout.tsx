import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/providers/app-providers";

const display = Inter({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700", "800"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "Personal Management Dashboard",
    template: "%s — Personal Management Dashboard",
  },
  description: "Personal Management Dashboard",
};

/**
 * Runs before hydration so the saved theme preference (persisted by
 * zustand under the "pmd-preferences" localStorage key) applies before
 * the first paint — otherwise dark-mode users would see a light flash.
 * ThemeSync (mounted in AppProviders) takes over from here for anything
 * that happens after hydration, including live preference changes.
 */
const noFlashThemeScript = `
(function () {
  try {
    var stored = JSON.parse(localStorage.getItem("pmd-preferences") || "null");
    var theme = stored && stored.state ? stored.state.theme : "system";
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (theme === "dark" || (theme === "system" && prefersDark)) {
      document.documentElement.classList.add("dark");
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlashThemeScript }} />
      </head>
      <body className="min-h-screen bg-background text-foreground">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
