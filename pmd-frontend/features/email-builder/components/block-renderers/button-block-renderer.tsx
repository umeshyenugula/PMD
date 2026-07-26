import type { EmailBlockOfType } from "@/features/email-builder/types";

export function ButtonBlockRenderer({ block }: { block: EmailBlockOfType<"button"> }) {
  const { content, styles } = block;
  const justify = styles.align === "left" ? "justify-start" : styles.align === "right" ? "justify-end" : "justify-center";

  return (
    <div className={`flex ${justify}`}>
      <span
        style={{
          backgroundColor: styles.backgroundColor,
          color: styles.textColor,
          borderRadius: styles.borderRadius,
        }}
        className="inline-block px-5 py-2.5 text-sm font-medium"
      >
        {content.label || "Button"}
      </span>
    </div>
  );
}
