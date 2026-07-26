import { z } from "zod";

/**
 * Foundation block types only. Advanced blocks (columns, social, video, HTML,
 * dynamic merge fields, …) are additive in later chapters — nothing here
 * needs to change to support them, since the editor keys off `type` and
 * every consumer already falls back gracefully to `default: never`.
 */
export const blockTypes = ["text", "heading", "image", "button", "divider", "spacer"] as const;

export const blockTypeSchema = z.enum(blockTypes);

/** Shared alignment enum reused across several block styles. */
const alignmentSchema = z.enum(["left", "center", "right"]);

// ---------------------------------------------------------------------------
// Per-type content / styles / settings
//
// Every block carries the same three buckets so the properties panel and
// canvas renderers can stay generic:
//  - content: the editable "what" (copy, src, href, …)
//  - styles:  visual knobs the future HTML renderer will read
//  - settings: editor/behavioral knobs unrelated to visual style
// ---------------------------------------------------------------------------

const textBlockSchema = z.object({
  type: z.literal("text"),
  content: z.object({
    text: z.string(),
  }),
  styles: z.object({
    fontSize: z.number().min(10).max(48),
    color: z.string(),
    align: alignmentSchema,
  }),
  settings: z.object({
    lineHeight: z.number().min(1).max(2.5),
  }),
});

const headingBlockSchema = z.object({
  type: z.literal("heading"),
  content: z.object({
    text: z.string(),
    level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  }),
  styles: z.object({
    fontSize: z.number().min(16).max(64),
    color: z.string(),
    align: alignmentSchema,
  }),
  settings: z.object({
    bold: z.boolean(),
  }),
});

const imageBlockSchema = z.object({
  type: z.literal("image"),
  content: z.object({
    src: z.string(),
    alt: z.string(),
  }),
  styles: z.object({
    width: z.number().min(10).max(100),
    align: alignmentSchema,
    borderRadius: z.number().min(0).max(48),
  }),
  settings: z.object({
    linkHref: z.string().optional(),
  }),
});

const buttonBlockSchema = z.object({
  type: z.literal("button"),
  content: z.object({
    label: z.string(),
    href: z.string(),
  }),
  styles: z.object({
    backgroundColor: z.string(),
    textColor: z.string(),
    align: alignmentSchema,
    borderRadius: z.number().min(0).max(48),
  }),
  settings: z.object({
    openInNewTab: z.boolean(),
  }),
});

const dividerBlockSchema = z.object({
  type: z.literal("divider"),
  content: z.object({}),
  styles: z.object({
    color: z.string(),
    thickness: z.number().min(1).max(8),
  }),
  settings: z.object({
    style: z.enum(["solid", "dashed", "dotted"]),
  }),
});

const spacerBlockSchema = z.object({
  type: z.literal("spacer"),
  content: z.object({}),
  styles: z.object({
    height: z.number().min(4).max(200),
  }),
  settings: z.object({}),
});

/**
 * Discriminated union keyed on `type`. This is what makes the block system
 * extendable: a future block adds one variant here and the editor, canvas,
 * and properties panel narrow correctly with no other changes required.
 */
export const emailBlockVariantSchema = z.discriminatedUnion("type", [
  textBlockSchema,
  headingBlockSchema,
  imageBlockSchema,
  buttonBlockSchema,
  dividerBlockSchema,
  spacerBlockSchema,
]);

/** Fields every block has regardless of type. */
const blockBaseSchema = z.object({
  id: z.string(),
  metadata: z.object({
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
  /** Reserved for future container/layout blocks (e.g. columns). Foundation
   *  blocks are all leaves, so this stays empty for now. */
  children: z.array(z.string()).optional(),
});

export const emailBlockSchema = z.intersection(blockBaseSchema, emailBlockVariantSchema);

export const blockSchemaByType = {
  text: textBlockSchema,
  heading: headingBlockSchema,
  image: imageBlockSchema,
  button: buttonBlockSchema,
  divider: dividerBlockSchema,
  spacer: spacerBlockSchema,
} as const;
