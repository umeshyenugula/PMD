import { z } from "zod";
import { emailBlockSchema } from "@/features/email-builder/schemas/block.schema";

export const emailTemplateSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Template name is required"),
  blocks: z.array(emailBlockSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

/** Payload shape for renaming a template from the toolbar. */
export const renameTemplateSchema = z.object({
  name: z.string().min(1, "Template name is required").max(120),
});

export type RenameTemplateValues = z.infer<typeof renameTemplateSchema>;
