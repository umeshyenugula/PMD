import { useBuilderStore } from "@/features/email-builder/store/builder.store";
import type { EmailBlock } from "@/features/email-builder/types";

export function useSelectedBlock(): EmailBlock | null {
  const selectedBlockId = useBuilderStore((state) => state.selectedBlockId);
  const blocks = useBuilderStore((state) => state.template.blocks);
  return blocks.find((block) => block.id === selectedBlockId) ?? null;
}
