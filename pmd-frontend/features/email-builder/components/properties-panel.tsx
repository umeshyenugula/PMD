"use client";

import { MousePointer } from "lucide-react";
import { useSelectedBlock } from "@/features/email-builder/hooks/use-selected-block";
import { TextProperties } from "@/features/email-builder/components/property-fields/text-properties";
import { HeadingProperties } from "@/features/email-builder/components/property-fields/heading-properties";
import { ImageProperties } from "@/features/email-builder/components/property-fields/image-properties";
import { ButtonProperties } from "@/features/email-builder/components/property-fields/button-properties";
import { DividerProperties } from "@/features/email-builder/components/property-fields/divider-properties";
import { SpacerProperties } from "@/features/email-builder/components/property-fields/spacer-properties";
import { Badge } from "@/components/ui/badge";

export function PropertiesPanel() {
  const block = useSelectedBlock();

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-l border-border bg-background">
      <div className="flex items-center justify-between border-b border-border px-4 py-4">
        <h2 className="font-display text-sm font-semibold text-foreground">Properties</h2>
        {block && (
          <Badge variant="outline" className="capitalize">
            {block.type}
          </Badge>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {!block ? (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
            <MousePointer className="h-5 w-5 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Select a block on the canvas to edit its properties.</p>
          </div>
        ) : (
          <PropertiesForBlock block={block} />
        )}
      </div>
    </aside>
  );
}

function PropertiesForBlock({ block }: { block: NonNullable<ReturnType<typeof useSelectedBlock>> }) {
  switch (block.type) {
    case "text":
      return <TextProperties block={block} />;
    case "heading":
      return <HeadingProperties block={block} />;
    case "image":
      return <ImageProperties block={block} />;
    case "button":
      return <ButtonProperties block={block} />;
    case "divider":
      return <DividerProperties block={block} />;
    case "spacer":
      return <SpacerProperties block={block} />;
    default: {
      const _exhaustive: never = block;
      return _exhaustive;
    }
  }
}
