import { AppShell } from "@/components/layout/app-shell";

export default function BuilderLayout({ children }: { children: React.ReactNode }) {
  return <AppShell fullBleed>{children}</AppShell>;
}
