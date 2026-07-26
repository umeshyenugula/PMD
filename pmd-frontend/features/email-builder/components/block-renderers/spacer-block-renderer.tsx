import type { EmailBlockOfType } from "@/features/email-builder/types";

export function SpacerBlockRenderer({ block }: { block: EmailBlockOfType<"spacer"> }) {
  return <div style={{ height: block.styles.height }} aria-hidden="true" />;
}
