import type { EmailBlockOfType } from "@/features/email-builder/types";

export function HeadingBlockRenderer({ block }: { block: EmailBlockOfType<"heading"> }) {
  const { content, styles, settings } = block;
  const Tag = (`h${content.level}` as unknown) as "h1" | "h2" | "h3";

  return (
    <Tag
      style={{
        fontSize: styles.fontSize,
        color: styles.color,
        textAlign: styles.align,
        fontWeight: settings.bold ? 700 : 500,
      }}
      className="font-display"
    >
      {content.text || "Empty heading"}
    </Tag>
  );
}
