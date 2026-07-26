import { useBuilderStore } from "@/features/email-builder/store/builder.store";
import type { EmailBlockOfType } from "@/features/email-builder/types";
import { NumberField, PropertyRow, PropertySection } from "@/features/email-builder/components/property-fields/shared";

export function SpacerProperties({ block }: { block: EmailBlockOfType<"spacer"> }) {
  const updateBlock = useBuilderStore((state) => state.updateBlock);

  return (
    <PropertySection title="Style">
      <PropertyRow label="Height (px)">
        <NumberField
          value={block.styles.height}
          min={4}
          max={200}
          onChange={(height) => updateBlock(block.id, { styles: { height } })}
        />
      </PropertyRow>
    </PropertySection>
  );
}
