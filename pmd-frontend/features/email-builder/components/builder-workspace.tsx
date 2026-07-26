"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { BlockLibrary } from "@/features/email-builder/components/block-library";
import { BuilderCanvas, CANVAS_DROPPABLE_ID } from "@/features/email-builder/components/builder-canvas";
import { PropertiesPanel } from "@/features/email-builder/components/properties-panel";
import { BuilderToolbar } from "@/features/email-builder/components/builder-toolbar";
import { BlockRenderer } from "@/features/email-builder/components/block-renderers/block-renderer";
import { BLOCK_LIBRARY } from "@/features/email-builder/constants/blocks";
import { resolveIcon } from "@/features/email-builder/utils/resolve-icon";
import { useBuilderStore } from "@/features/email-builder/store/builder.store";
import { useBuilderShortcuts } from "@/features/email-builder/hooks/use-builder-shortcuts";
import type { BuilderDragData } from "@/features/email-builder/types";

export function BuilderWorkspace() {
  useBuilderShortcuts();

  const [activeDrag, setActiveDrag] = useState<BuilderDragData | null>(null);
  const blocks = useBuilderStore((state) => state.template.blocks);
  const addBlock = useBuilderStore((state) => state.addBlock);
  const reorderBlocks = useBuilderStore((state) => state.reorderBlocks);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } })
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveDrag((event.active.data.current as BuilderDragData | undefined) ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveDrag(null);
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current as BuilderDragData | undefined;
    const overData = over.data.current as BuilderDragData | undefined;
    if (!activeData) return;

    if (activeData.source === "library") {
      const dropIndex =
        overData?.source === "canvas"
          ? blocks.findIndex((b) => b.id === overData.blockId)
          : over.id === CANVAS_DROPPABLE_ID
            ? blocks.length
            : -1;

      if (dropIndex === -1) return;
      addBlock(activeData.blockType, dropIndex);
      return;
    }

    if (activeData.source === "canvas" && overData?.source === "canvas" && active.id !== over.id) {
      const fromIndex = blocks.findIndex((b) => b.id === activeData.blockId);
      const toIndex = blocks.findIndex((b) => b.id === overData.blockId);
      if (fromIndex !== -1 && toIndex !== -1) {
        reorderBlocks(fromIndex, toIndex);
      }
    }
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex h-full min-h-0 flex-col">
        <BuilderToolbar />
        <div className="flex min-h-0 flex-1">
          <BlockLibrary />
          <BuilderCanvas />
          <PropertiesPanel />
        </div>
      </div>

      <DragOverlay>{activeDrag ? <DragPreview drag={activeDrag} /> : null}</DragOverlay>
    </DndContext>
  );
}

function DragPreview({ drag }: { drag: BuilderDragData }) {
  if (drag.source === "library") {
    const entry = BLOCK_LIBRARY.find((e) => e.type === drag.blockType);
    if (!entry) return null;
    const Icon = resolveIcon(entry.icon);
    return (
      <div className="flex items-center gap-2 rounded-xl border border-accent bg-background px-3 py-2 shadow-lg">
        <Icon className="h-4 w-4 text-accent" />
        <span className="text-sm font-medium text-foreground">{entry.label}</span>
      </div>
    );
  }

  const block = useBuilderStore.getState().template.blocks.find((b) => b.id === drag.blockId);
  if (!block) return null;
  return (
    <div className="max-w-sm rounded-lg border border-accent bg-background p-2 opacity-90 shadow-lg">
      <BlockRenderer block={block} />
    </div>
  );
}
