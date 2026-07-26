import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBuilderStore } from "@/features/email-builder/store/builder.store";
import type { EmailBlockOfType } from "@/features/email-builder/types";
import { ColorField, NumberField, PropertyRow, PropertySection } from "@/features/email-builder/components/property-fields/shared";

export function DividerProperties({ block }: { block: EmailBlockOfType<"divider"> }) {
  const updateBlock = useBuilderStore((state) => state.updateBlock);

  return (
    <PropertySection title="Style">
      <PropertyRow label="Color">
        <ColorField value={block.styles.color} onChange={(color) => updateBlock(block.id, { styles: { ...block.styles, color } })} />
      </PropertyRow>
      <PropertyRow label="Thickness">
        <NumberField
          value={block.styles.thickness}
          min={1}
          max={8}
          onChange={(thickness) => updateBlock(block.id, { styles: { ...block.styles, thickness } })}
        />
      </PropertyRow>
      <PropertyRow label="Line style">
        <Select value={block.settings.style} onValueChange={(style) => updateBlock(block.id, { settings: { style: style as "solid" | "dashed" | "dotted" } })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="solid">Solid</SelectItem>
            <SelectItem value="dashed">Dashed</SelectItem>
            <SelectItem value="dotted">Dotted</SelectItem>
          </SelectContent>
        </Select>
      </PropertyRow>
    </PropertySection>
  );
}
