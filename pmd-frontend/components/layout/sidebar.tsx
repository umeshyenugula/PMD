"use client";

import { Separator } from "@/components/ui/separator";
import { Logo } from "@/components/shared/logo";
import { NavLinks } from "@/components/layout/nav-links";
import { primaryNav, settingsNav } from "@/lib/config/nav";

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-background px-4 py-6 lg:flex">
      <div className="flex items-center gap-2 px-2 pb-6">
        <div className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
        <Logo />
      </div>

      <NavLinks items={primaryNav} />

      <Separator className="my-4" />

      <p className="px-3 pb-2 font-mono-label text-[10px] uppercase text-muted-foreground">Settings</p>
      <NavLinks items={settingsNav} />

      <div className="mt-auto px-3 pt-6">
        <p className="text-xs text-muted-foreground">Personal Management Dashboard</p>
      </div>
    </aside>
  );
}
