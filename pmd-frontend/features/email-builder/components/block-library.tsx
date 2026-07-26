import { BLOCK_LIBRARY } from "@/features/email-builder/constants/blocks";
import { BlockLibraryItem } from "@/features/email-builder/components/block-library-item";

export function BlockLibrary() {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-background">
      <div className="border-b border-border px-4 py-4">
        <h2 className="font-display text-sm font-semibold text-foreground">Blocks</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">Drag onto the canvas, or click to append</p>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {BLOCK_LIBRARY.map((entry) => (
          <BlockLibraryItem key={entry.type} entry={entry} />
        ))}
      </div>
    </aside>
  );
}
