import type { z } from "zod";
import type {
  blockTypes,
  emailBlockSchema,
  emailBlockVariantSchema,
} from "@/features/email-builder/schemas/block.schema";
import type { emailTemplateSchema } from "@/features/email-builder/schemas/template.schema";

export type EmailBlockType = (typeof blockTypes)[number];

/** The full block, including shared fields (id, metadata, children). */
export type EmailBlock = z.infer<typeof emailBlockSchema>;

/** Just the type-specific slice (content/styles/settings), pre-union-merge. */
export type EmailBlockVariant = z.infer<typeof emailBlockVariantSchema>;

/** Narrows an EmailBlock to a specific type — e.g. `Extract<EmailBlock, "button">`. */
export type EmailBlockOfType<T extends EmailBlockType> = EmailBlock & { type: T };

export type EmailTemplate = z.infer<typeof emailTemplateSchema>;

/** One block library entry shown in the left panel. */
export interface BlockLibraryEntry {
  type: EmailBlockType;
  label: string;
  description: string;
  icon: string;
}

/**
 * A single undo/redo checkpoint. Storing the whole blocks array per entry
 * keeps the reducer trivial; the foundation's block counts are small enough
 * that this is cheap, and it avoids bug-prone inverse-operation bookkeeping.
 * Revisit with a patch-based history if block counts grow large later.
 */
export interface BuilderHistoryEntry {
  blocks: EmailBlock[];
}

/** dnd-kit drag payload carried in `active.data.current`. */
export type BuilderDragData =
  | { source: "library"; blockType: EmailBlockType }
  | { source: "canvas"; blockId: string };
