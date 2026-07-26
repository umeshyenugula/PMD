import type { EmailBlock, EmailBlockType, EmailBlockVariant } from "@/features/email-builder/types";

export function generateBlockId(): string {
  return `blk_${crypto.randomUUID()}`;
}

/** Type-specific default content/styles/settings for a freshly-added block. */
function defaultVariant(type: EmailBlockType): EmailBlockVariant {
  switch (type) {
    case "text":
      return {
        type: "text",
        content: { text: "Add your text here. Double-click to edit." },
        styles: { fontSize: 15, color: "#0d0d10", align: "left" },
        settings: { lineHeight: 1.6 },
      };
    case "heading":
      return {
        type: "heading",
        content: { text: "Your heading", level: 2 },
        styles: { fontSize: 28, color: "#0d0d10", align: "left" },
        settings: { bold: true },
      };
    case "image":
      return {
        type: "image",
        content: { src: "", alt: "" },
        styles: { width: 100, align: "center", borderRadius: 0 },
        settings: {},
      };
    case "button":
      return {
        type: "button",
        content: { label: "Click here", href: "https://" },
        styles: { backgroundColor: "#4b3cf0", textColor: "#ffffff", align: "center", borderRadius: 8 },
        settings: { openInNewTab: true },
      };
    case "divider":
      return {
        type: "divider",
        content: {},
        styles: { color: "#e8e8eb", thickness: 1 },
        settings: { style: "solid" },
      };
    case "spacer":
      return {
        type: "spacer",
        content: {},
        styles: { height: 24 },
        settings: {},
      };
  }
}

export function createBlock(type: EmailBlockType): EmailBlock {
  const now = new Date().toISOString();
  return {
    id: generateBlockId(),
    metadata: { createdAt: now, updatedAt: now },
    ...defaultVariant(type),
  } as EmailBlock;
}

export function duplicateBlockData(block: EmailBlock): EmailBlock {
  const now = new Date().toISOString();
  return {
    ...block,
    id: generateBlockId(),
    metadata: { createdAt: now, updatedAt: now },
  };
}

export function createEmptyTemplate(name = "Untitled template") {
  const now = new Date().toISOString();
  return {
    id: `tpl_${crypto.randomUUID()}`,
    name,
    blocks: [],
    createdAt: now,
    updatedAt: now,
  };
}
