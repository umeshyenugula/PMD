import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBuilderStore } from "@/features/email-builder/store/builder.store";
import type { EmailBlockOfType } from "@/features/email-builder/types";
import { AlignField, ColorField, NumberField, PropertyRow, PropertySection } from "@/features/email-builder/components/property-fields/shared";
import { AIGenerateButton } from "@/features/email-builder/components/property-fields/ai-generate-button";

export function HeadingProperties({ block }: { block: EmailBlockOfType<"heading"> }) {
  const updateBlock = useBuilderStore((state) => state.updateBlock);

  return (
    <>
      <PropertySection title="Content">
        <PropertyRow label="Heading text">
          <Input
            value={block.content.text}
            onChange={(e) => updateBlock(block.id, { content: { ...block.content, text: e.target.value } })}
          />
        </PropertyRow>
        <AIGenerateButton
          blockType="heading"
          onInsert={(text) => updateBlock(block.id, { content: { ...block.content, text } })}
        />
        <PropertyRow label="Level">
          <Select
            value={String(block.content.level)}
            onValueChange={(v) =>
              updateBlock(block.id, { content: { ...block.content, level: Number(v) as 1 | 2 | 3 } })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">H1</SelectItem>
              <SelectItem value="2">H2</SelectItem>
              <SelectItem value="3">H3</SelectItem>
            </SelectContent>
          </Select>
        </PropertyRow>
      </PropertySection>

      <PropertySection title="Style">
        <PropertyRow label="Font size">
          <NumberField
            value={block.styles.fontSize}
            min={16}
            max={64}
            onChange={(fontSize) => updateBlock(block.id, { styles: { ...block.styles, fontSize } })}
          />
        </PropertyRow>
        <PropertyRow label="Color">
          <ColorField value={block.styles.color} onChange={(color) => updateBlock(block.id, { styles: { ...block.styles, color } })} />
        </PropertyRow>
        <PropertyRow label="Alignment">
          <AlignField value={block.styles.align} onChange={(align) => updateBlock(block.id, { styles: { ...block.styles, align } })} />
        </PropertyRow>
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground">Bold</Label>
          <Switch checked={block.settings.bold} onCheckedChange={(bold) => updateBlock(block.id, { settings: { bold } })} />
        </div>
      </PropertySection>
    </>
  );
}
