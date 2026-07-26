import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { AuthGuard } from "@/features/auth/components/auth-guard";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: React.ReactNode;
  /**
   * Full-bleed pages (canvas/editor-style UIs) manage their own spacing and
   * need the full viewport height/width — the standard padded, centered
   * reading column would otherwise clip them. Defaults to false so every
   * existing route keeps its exact current behavior.
   */
  fullBleed?: boolean;
}

export function AppShell({ children, fullBleed = false }: AppShellProps) {
  return (
    <AuthGuard>
      <TooltipProvider delayDuration={200}>
        <div className={cn("flex bg-background", fullBleed ? "h-screen overflow-hidden" : "min-h-screen")}>
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar />
            {fullBleed ? (
              <main className="min-h-0 flex-1 overflow-hidden">{children}</main>
            ) : (
              <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
                <div className="mx-auto w-full max-w-5xl">{children}</div>
              </main>
            )}
          </div>
        </div>
      </TooltipProvider>
    </AuthGuard>
  );
}
