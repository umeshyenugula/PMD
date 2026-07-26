"use client";

import { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Copy, GripVertical, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { EmailBlock } from "@/features/email-builder/types";
import { BlockRenderer } from "@/features/email-builder/components/block-renderers/block-renderer";
import { useBuilderStore } from "@/features/email-builder/store/builder.store";

interface CanvasBlockProps {
  block: EmailBlock;
  isSelected: boolean;
}

export const CanvasBlock = memo(function CanvasBlock({ block, isSelected }: CanvasBlockProps) {
  const selectBlock = useBuilderStore((state) => state.selectBlock);
  const duplicateBlock = useBuilderStore((state) => state.duplicateBlock);
  const removeBlock = useBuilderStore((state) => state.removeBlock);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
    data: { source: "canvas", blockId: block.id },
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={(event) => {
        event.stopPropagation();
        selectBlock(block.id);
      }}
      className={cn(
        "group relative rounded-lg border border-transparent p-2 transition-colors",
        isSelected ? "border-accent ring-1 ring-accent" : "hover:border-border",
        isDragging && "z-10 opacity-60"
      )}
    >
      <div
        className={cn(
          "absolute -left-1 -top-1 flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5 opacity-0 shadow-sm transition-opacity",
          "group-hover:opacity-100",
          isSelected && "opacity-100"
        )}
      >
        <button
          {...attributes}
          {...listeners}
          type="button"
          className="flex h-6 w-6 cursor-grab items-center justify-center rounded-md text-muted-foreground hover:bg-surface active:cursor-grabbing"
          aria-label="Drag to reorder"
          onClick={(event) => event.stopPropagation()}
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-surface"
              onClick={(event) => {
                event.stopPropagation();
                duplicateBlock(block.id);
              }}
              aria-label="Duplicate block"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </TooltipTrigger>
          <TooltipContent>Duplicate</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              onClick={(event) => {
                event.stopPropagation();
                removeBlock(block.id);
              }}
              aria-label="Delete block"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </TooltipTrigger>
          <TooltipContent>Delete</TooltipContent>
        </Tooltip>
      </div>

      <BlockRenderer block={block} />
    </div>
  );
});
