"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { cn } from "@/lib/utils";
import { useBuilderStore } from "@/features/email-builder/store/builder.store";
import { CanvasBlock } from "@/features/email-builder/components/canvas-block";
import { EmptyCanvasState } from "@/features/email-builder/components/empty-canvas-state";
import { BUILDER_CANVAS_MAX_WIDTH } from "@/features/email-builder/constants/blocks";

export const CANVAS_DROPPABLE_ID = "builder-canvas";

export function BuilderCanvas() {
  const blocks = useBuilderStore((state) => state.template.blocks);
  const selectedBlockId = useBuilderStore((state) => state.selectedBlockId);
  const selectBlock = useBuilderStore((state) => state.selectBlock);

  const { setNodeRef, isOver } = useDroppable({ id: CANVAS_DROPPABLE_ID });

  return (
    <div className="flex-1 overflow-y-auto bg-surface px-6 py-8" onClick={() => selectBlock(null)}>
      <div
        ref={setNodeRef}
        style={{ maxWidth: BUILDER_CANVAS_MAX_WIDTH }}
        className={cn(
          "mx-auto min-h-[400px] rounded-2xl border border-border bg-background p-6 shadow-sm transition-colors",
          isOver && "border-accent ring-1 ring-accent"
        )}
      >
        {blocks.length === 0 ? (
          <EmptyCanvasState />
        ) : (
          <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-1">
              {blocks.map((block) => (
                <CanvasBlock key={block.id} block={block} isSelected={block.id === selectedBlockId} />
              ))}
            </div>
          </SortableContext>
        )}
      </div>
    </div>
  );
}
