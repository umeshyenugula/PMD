import { cn } from "@/lib/utils";

export function LoadingSpinner({ className, label }: { className?: string; label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3">
      <div
        className={cn(
          "h-6 w-6 animate-spin rounded-full border-2 border-border border-t-accent",
          className
        )}
      />
      {label && <p className="font-mono-label text-[11px] uppercase text-muted-foreground">{label}</p>}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function FullPageLoader({ label }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <LoadingSpinner label={label} />
    </div>
  );
}
