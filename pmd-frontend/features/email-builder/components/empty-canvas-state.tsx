import { LayoutTemplate } from "lucide-react";

export function EmptyCanvasState() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border py-20 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-muted-foreground">
        <LayoutTemplate className="h-5 w-5" />
      </span>
      <div>
        <p className="text-sm font-medium text-foreground">Your canvas is empty</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Drag a block from the left panel, or click one to add it here.
        </p>
      </div>
    </div>
  );
}
