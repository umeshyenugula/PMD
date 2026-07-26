import type { EmailBlock } from "@/features/email-builder/types";
import { TextBlockRenderer } from "@/features/email-builder/components/block-renderers/text-block-renderer";
import { HeadingBlockRenderer } from "@/features/email-builder/components/block-renderers/heading-block-renderer";
import { ImageBlockRenderer } from "@/features/email-builder/components/block-renderers/image-block-renderer";
import { ButtonBlockRenderer } from "@/features/email-builder/components/block-renderers/button-block-renderer";
import { DividerBlockRenderer } from "@/features/email-builder/components/block-renderers/divider-block-renderer";
import { SpacerBlockRenderer } from "@/features/email-builder/components/block-renderers/spacer-block-renderer";

/**
 * This is a preview renderer for the editor canvas and the in-app Preview
 * dialog only — it produces React output, not the email-safe HTML/MJML the
 * "final HTML generation" chapter will produce.
 */
export function BlockRenderer({ block }: { block: EmailBlock }) {
  switch (block.type) {
    case "text":
      return <TextBlockRenderer block={block} />;
    case "heading":
      return <HeadingBlockRenderer block={block} />;
    case "image":
      return <ImageBlockRenderer block={block} />;
    case "button":
      return <ButtonBlockRenderer block={block} />;
    case "divider":
      return <DividerBlockRenderer block={block} />;
    case "spacer":
      return <SpacerBlockRenderer block={block} />;
    default: {
      const _exhaustive: never = block;
      return _exhaustive;
    }
  }
}
