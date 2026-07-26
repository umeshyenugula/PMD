import type { BlockLibraryEntry } from "@/features/email-builder/types";

/**
 * Icon is a lucide-react component name (string) rather than the component
 * itself, so this file stays a plain data module — the icon is resolved to
 * a component in block-library-item.tsx. Add a new entry here and a variant
 * in block.schema.ts to introduce a block type; nothing else needs to know.
 */
export const BLOCK_LIBRARY: BlockLibraryEntry[] = [
  { type: "text", label: "Text", description: "A paragraph of body copy", icon: "Type" },
  { type: "heading", label: "Heading", description: "A section title", icon: "Heading2" },
  { type: "image", label: "Image", description: "A photo, logo, or graphic", icon: "Image" },
  { type: "button", label: "Button", description: "A call-to-action link", icon: "MousePointerClick" },
  { type: "divider", label: "Divider", description: "A horizontal separator line", icon: "Minus" },
  { type: "spacer", label: "Spacer", description: "Empty vertical space", icon: "MoveVertical" },
];

export const BUILDER_CANVAS_MAX_WIDTH = 640;

export const MAX_HISTORY_ENTRIES = 50;
