import { Input } from "@/components/ui/input";
import { useBuilderStore } from "@/features/email-builder/store/builder.store";
import type { EmailBlockOfType } from "@/features/email-builder/types";
import { AlignField, NumberField, PropertyRow, PropertySection } from "@/features/email-builder/components/property-fields/shared";

export function ImageProperties({ block }: { block: EmailBlockOfType<"image"> }) {
  const updateBlock = useBuilderStore((state) => state.updateBlock);

  return (
    <>
      <PropertySection title="Content">
        <PropertyRow label="Image URL">
          <Input
            value={block.content.src}
            placeholder="https://…"
            onChange={(e) => updateBlock(block.id, { content: { ...block.content, src: e.target.value } })}
          />
        </PropertyRow>
        <PropertyRow label="Alt text">
          <Input
            value={block.content.alt}
            onChange={(e) => updateBlock(block.id, { content: { ...block.content, alt: e.target.value } })}
          />
        </PropertyRow>
        <PropertyRow label="Link (optional)">
          <Input
            value={block.settings.linkHref ?? ""}
            placeholder="https://…"
            onChange={(e) => updateBlock(block.id, { settings: { linkHref: e.target.value } })}
          />
        </PropertyRow>
      </PropertySection>

      <PropertySection title="Style">
        <PropertyRow label="Width (%)">
          <NumberField
            value={block.styles.width}
            min={10}
            max={100}
            onChange={(width) => updateBlock(block.id, { styles: { ...block.styles, width } })}
          />
        </PropertyRow>
        <PropertyRow label="Alignment">
          <AlignField value={block.styles.align} onChange={(align) => updateBlock(block.id, { styles: { ...block.styles, align } })} />
        </PropertyRow>
        <PropertyRow label="Border radius">
          <NumberField
            value={block.styles.borderRadius}
            min={0}
            max={48}
            onChange={(borderRadius) => updateBlock(block.id, { styles: { ...block.styles, borderRadius } })}
          />
        </PropertyRow>
      </PropertySection>
    </>
  );
}
