import { useMutation } from "@tanstack/react-query";
import { generateBlockCopy, type GenerateBlockCopyParams } from "@/features/email-builder/api/email-builder.api";

/** Groq-powered copy generation for a single block — see AIGenerateButton. */
export function useGenerateBlockCopy() {
  return useMutation({
    mutationFn: (params: GenerateBlockCopyParams) => generateBlockCopy(params),
  });
}
