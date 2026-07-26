import { z } from "zod";

export const profileSchema = z.object({
  full_name: z.string().trim().min(1, "Full name is required.").max(255),
  avatar_url: z.union([z.literal(""), z.string().trim().url("Enter a valid URL.")]),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
