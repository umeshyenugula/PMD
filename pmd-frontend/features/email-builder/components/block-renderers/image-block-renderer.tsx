import { Image as ImageIcon } from "lucide-react";
import type { EmailBlockOfType } from "@/features/email-builder/types";

export function ImageBlockRenderer({ block }: { block: EmailBlockOfType<"image"> }) {
  const { content, styles } = block;
  const justify = styles.align === "left" ? "justify-start" : styles.align === "right" ? "justify-end" : "justify-center";

  return (
    <div className={`flex ${justify}`}>
      {content.src ? (
        // eslint-disable-next-line @next/next/no-img-element -- editor preview only, not final HTML output
        <img
          src={content.src}
          alt={content.alt}
          style={{ width: `${styles.width}%`, borderRadius: styles.borderRadius }}
        />
      ) : (
        <div
          style={{ width: `${styles.width}%`, borderRadius: styles.borderRadius }}
          className="flex h-32 items-center justify-center gap-2 border border-dashed border-border bg-surface text-sm text-muted-foreground"
        >
          <ImageIcon className="h-4 w-4" />
          No image selected
        </div>
      )}
    </div>
  );
}
