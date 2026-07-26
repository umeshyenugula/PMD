"use client";

import { useDraggable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import { resolveIcon } from "@/features/email-builder/utils/resolve-icon";
import type { BlockLibraryEntry } from "@/features/email-builder/types";
import { useBuilderStore } from "@/features/email-builder/store/builder.store";

export function BlockLibraryItem({ entry }: { entry: BlockLibraryEntry }) {
  const addBlock = useBuilderStore((state) => state.addBlock);
  const Icon = resolveIcon(entry.icon);

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `library-${entry.type}`,
    data: { source: "library", blockType: entry.type },
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      {...listeners}
      {...attributes}
      onClick={() => addBlock(entry.type)}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 text-left transition-colors hover:border-accent hover:bg-surfaceHover",
        isDragging && "opacity-40"
      )}
      title={`Add ${entry.label} block`}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface text-muted-foreground">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-foreground">{entry.label}</span>
        <span className="block truncate text-xs text-muted-foreground">{entry.description}</span>
      </span>
    </button>
  );
}
