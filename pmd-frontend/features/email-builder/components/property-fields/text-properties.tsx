import { Textarea } from "@/components/ui/textarea";
import { useBuilderStore } from "@/features/email-builder/store/builder.store";
import type { EmailBlockOfType } from "@/features/email-builder/types";
import { AlignField, ColorField, NumberField, PropertyRow, PropertySection } from "@/features/email-builder/components/property-fields/shared";
import { AIGenerateButton } from "@/features/email-builder/components/property-fields/ai-generate-button";

export function TextProperties({ block }: { block: EmailBlockOfType<"text"> }) {
  const updateBlock = useBuilderStore((state) => state.updateBlock);

  return (
    <>
      <PropertySection title="Content">
        <PropertyRow label="Text">
          <Textarea
            value={block.content.text}
            onChange={(e) => updateBlock(block.id, { content: { text: e.target.value } })}
            rows={4}
          />
        </PropertyRow>
        <AIGenerateButton blockType="text" onInsert={(text) => updateBlock(block.id, { content: { text } })} />
      </PropertySection>

      <PropertySection title="Style">
        <PropertyRow label="Font size">
          <NumberField
            value={block.styles.fontSize}
            min={10}
            max={48}
            onChange={(fontSize) => updateBlock(block.id, { styles: { ...block.styles, fontSize } })}
          />
        </PropertyRow>
        <PropertyRow label="Color">
          <ColorField value={block.styles.color} onChange={(color) => updateBlock(block.id, { styles: { ...block.styles, color } })} />
        </PropertyRow>
        <PropertyRow label="Alignment">
          <AlignField value={block.styles.align} onChange={(align) => updateBlock(block.id, { styles: { ...block.styles, align } })} />
        </PropertyRow>
        <PropertyRow label="Line height">
          <NumberField
            value={block.settings.lineHeight}
            min={1}
            max={2.5}
            step={0.1}
            onChange={(lineHeight) => updateBlock(block.id, { settings: { lineHeight } })}
          />
        </PropertyRow>
      </PropertySection>
    </>
  );
}
