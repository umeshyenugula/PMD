import { apiClient, unwrap } from "@/lib/api/client";
import type { EmailBlock, EmailTemplate } from "@/features/email-builder/types";
import type { PaginatedResult } from "@/types/api";

/**
 * Real service layer for the email builder, replacing the earlier in-memory
 * mock now that `apps.email_templates` exists on the backend (see
 * pmd-backend/apps/email_templates/{models,serializers,views}.py).
 *
 * Wire shape vs. domain shape: Django returns snake_case (`created_at`,
 * `updated_at`, `block_count`) — the same convention `features/sessions` and
 * `features/activity` already use — while the builder's own zod schema
 * (`emailTemplateSchema`) is camelCase, since that's what the store, canvas,
 * and properties panel were built against. The `to*` helpers below are the
 * only place that boundary is crossed; nothing else in the feature changed.
 */

export interface EmailTemplateSummary {
  id: string;
  name: string;
  blockCount: number;
  createdAt: string;
  updatedAt: string;
}

interface EmailTemplateDTO {
  id: string;
  name: string;
  blocks: EmailBlock[];
  created_at: string;
  updated_at: string;
}

interface EmailTemplateSummaryDTO {
  id: string;
  name: string;
  block_count: number;
  created_at: string;
  updated_at: string;
}

function toTemplate(dto: EmailTemplateDTO): EmailTemplate {
  return {
    id: dto.id,
    name: dto.name,
    blocks: dto.blocks,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

function toSummary(dto: EmailTemplateSummaryDTO): EmailTemplateSummary {
  return {
    id: dto.id,
    name: dto.name,
    blockCount: dto.block_count,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

/** GET /email-templates/ — paginated, newest-updated first. */
export async function listTemplates(page = 1): Promise<PaginatedResult<EmailTemplateSummary>> {
  const res = await apiClient.get<{
    success: boolean;
    count: number;
    next: string | null;
    previous: string | null;
    results: EmailTemplateSummaryDTO[];
  }>("/email-templates/", { params: { page } });

  const { count, next, previous, results } = res.data;
  return { count, next, previous, results: results.map(toSummary) };
}

/** POST /email-templates/ — create. `id`/timestamps are server-assigned, so only name+blocks go out. */
export async function saveTemplate(template: EmailTemplate): Promise<EmailTemplate> {
  const dto = await unwrap<EmailTemplateDTO>(
    apiClient.post("/email-templates/", { name: template.name, blocks: template.blocks })
  );
  return toTemplate(dto);
}

/** GET /email-templates/:id/ */
export async function fetchTemplate(id: string): Promise<EmailTemplate | null> {
  try {
    const dto = await unwrap<EmailTemplateDTO>(apiClient.get(`/email-templates/${id}/`));
    return toTemplate(dto);
  } catch {
    return null;
  }
}

/** PATCH /email-templates/:id/ */
export async function updateTemplate(
  id: string,
  patch: Partial<Omit<EmailTemplate, "id">>
): Promise<EmailTemplate> {
  const body: Record<string, unknown> = {};
  if (patch.name !== undefined) body.name = patch.name;
  if (patch.blocks !== undefined) body.blocks = patch.blocks;

  const dto = await unwrap<EmailTemplateDTO>(apiClient.patch(`/email-templates/${id}/`, body));
  return toTemplate(dto);
}

/** DELETE /email-templates/:id/ */
export async function deleteTemplate(id: string): Promise<{ deleted: boolean }> {
  return unwrap<{ deleted: boolean }>(apiClient.delete(`/email-templates/${id}/`));
}

/** GET /email-templates/:id/render/ — email-client-safe HTML for a saved template. */
export async function renderTemplate(id: string): Promise<{ html: string }> {
  return unwrap<{ html: string }>(apiClient.get(`/email-templates/${id}/render/`));
}

/**
 * POST /email-templates/preview/ — stateless render for in-progress (unsaved)
 * edits in the builder canvas. Used by the preview dialog so it can show the
 * real responsive HTML output without requiring a save first.
 */
export async function previewTemplate(name: string, blocks: EmailBlock[]): Promise<{ html: string }> {
  return unwrap<{ html: string }>(apiClient.post("/email-templates/preview/", { name, blocks }));
}

export interface GenerateBlockCopyParams {
  blockType: "heading" | "text" | "button";
  prompt: string;
  tone: string;
}

/**
 * POST /email-templates/ai/generate/ — Groq-powered copy for one block at a
 * time (Part 4b). Stateless, like preview — nothing is saved until the user
 * saves the template itself.
 */
export async function generateBlockCopy(params: GenerateBlockCopyParams): Promise<string> {
  const { content } = await unwrap<{ content: string }>(
    apiClient.post("/email-templates/ai/generate/", {
      block_type: params.blockType,
      prompt: params.prompt,
      tone: params.tone,
    })
  );
  return content;
}

/**
 * POST /email-templates/:id/send/ — send a saved template through the
 * user's own connected Gmail account (Part 4b). Requires a real
 * (already-saved) template id.
 */
export async function sendTemplate(id: string, to: string, subject: string): Promise<{ messageId: string }> {
  return unwrap<{ messageId: string }>(apiClient.post(`/email-templates/${id}/send/`, { to, subject }));
}
