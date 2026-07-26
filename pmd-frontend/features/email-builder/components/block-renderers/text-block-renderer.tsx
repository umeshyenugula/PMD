import type { EmailBlockOfType } from "@/features/email-builder/types";

export function TextBlockRenderer({ block }: { block: EmailBlockOfType<"text"> }) {
  const { content, styles, settings } = block;
  return (
    <p
      style={{
        fontSize: styles.fontSize,
        color: styles.color,
        textAlign: styles.align,
        lineHeight: settings.lineHeight,
      }}
      className="whitespace-pre-wrap"
    >
      {content.text || "Empty text block"}
    </p>
  );
}
