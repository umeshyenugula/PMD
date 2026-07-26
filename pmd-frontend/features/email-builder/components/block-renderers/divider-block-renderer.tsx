import type { EmailBlockOfType } from "@/features/email-builder/types";

export function DividerBlockRenderer({ block }: { block: EmailBlockOfType<"divider"> }) {
  const { styles, settings } = block;
  return (
    <hr
      style={{
        borderColor: styles.color,
        borderTopWidth: styles.thickness,
        borderStyle: settings.style,
      }}
    />
  );
}
