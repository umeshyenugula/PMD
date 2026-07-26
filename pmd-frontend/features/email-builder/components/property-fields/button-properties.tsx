import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useBuilderStore } from "@/features/email-builder/store/builder.store";
import type { EmailBlockOfType } from "@/features/email-builder/types";
import { AlignField, ColorField, NumberField, PropertyRow, PropertySection } from "@/features/email-builder/components/property-fields/shared";
import { AIGenerateButton } from "@/features/email-builder/components/property-fields/ai-generate-button";

export function ButtonProperties({ block }: { block: EmailBlockOfType<"button"> }) {
  const updateBlock = useBuilderStore((state) => state.updateBlock);

  return (
    <>
      <PropertySection title="Content">
        <PropertyRow label="Label">
          <Input
            value={block.content.label}
            onChange={(e) => updateBlock(block.id, { content: { ...block.content, label: e.target.value } })}
          />
        </PropertyRow>
        <AIGenerateButton
          blockType="button"
          onInsert={(label) => updateBlock(block.id, { content: { ...block.content, label } })}
        />
        <PropertyRow label="Link URL">
          <Input
            value={block.content.href}
            placeholder="https://…"
            onChange={(e) => updateBlock(block.id, { content: { ...block.content, href: e.target.value } })}
          />
        </PropertyRow>
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground">Open in new tab</Label>
          <Switch
            checked={block.settings.openInNewTab}
            onCheckedChange={(openInNewTab) => updateBlock(block.id, { settings: { openInNewTab } })}
          />
        </div>
      </PropertySection>

      <PropertySection title="Style">
        <PropertyRow label="Background">
          <ColorField
            value={block.styles.backgroundColor}
            onChange={(backgroundColor) => updateBlock(block.id, { styles: { ...block.styles, backgroundColor } })}
          />
        </PropertyRow>
        <PropertyRow label="Text color">
          <ColorField
            value={block.styles.textColor}
            onChange={(textColor) => updateBlock(block.id, { styles: { ...block.styles, textColor } })}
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
