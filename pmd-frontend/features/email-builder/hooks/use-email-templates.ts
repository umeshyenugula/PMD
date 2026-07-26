import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteTemplate,
  fetchTemplate,
  listTemplates,
  saveTemplate,
  sendTemplate,
  updateTemplate,
} from "@/features/email-builder/api/email-builder.api";
import { queryKeys } from "@/lib/query/keys";
import type { EmailTemplate } from "@/features/email-builder/types";

/** A template that hasn't been saved to the backend yet gets its id here (see block-factory.createEmptyTemplate). */
const UNSAVED_ID_PREFIX = "tpl_";

export function isUnsavedTemplateId(id: string): boolean {
  return id.startsWith(UNSAVED_ID_PREFIX);
}

export function useTemplate(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.emailTemplates.detail(id ?? ""),
    queryFn: () => fetchTemplate(id as string),
    enabled: !!id && !isUnsavedTemplateId(id),
  });
}

/** Paginated list of the current user's saved templates. */
export function useTemplates(page = 1) {
  return useQuery({
    queryKey: queryKeys.emailTemplates.list(page),
    queryFn: () => listTemplates(page),
    placeholderData: (previous) => previous,
  });
}

/**
 * Upserts the in-progress builder template: creates it on the first save
 * (while it still carries a client-generated `tpl_...` id) and PATCHes it on
 * every save after that.
 */
export function useSaveTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (template: EmailTemplate) =>
      isUnsavedTemplateId(template.id)
        ? saveTemplate(template)
        : updateTemplate(template.id, { name: template.name, blocks: template.blocks }),
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKeys.emailTemplates.detail(saved.id), saved);
      queryClient.invalidateQueries({ queryKey: queryKeys.emailTemplates.all() });
    },
  });
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTemplate(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.emailTemplates.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.emailTemplates.all() });
    },
  });
}

/** Sends a saved template through the user's connected Gmail account (Part 4b). */
export function useSendTemplate() {
  return useMutation({
    mutationFn: ({ id, to, subject }: { id: string; to: string; subject: string }) =>
      sendTemplate(id, to, subject),
  });
}
