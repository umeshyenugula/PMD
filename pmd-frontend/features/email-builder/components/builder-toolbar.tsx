"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Redo2, Undo2, Eye, Save, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useBuilderStore } from "@/features/email-builder/store/builder.store";
import { isUnsavedTemplateId, useSaveTemplate } from "@/features/email-builder/hooks/use-email-templates";
import { PreviewDialog } from "@/features/email-builder/components/preview-dialog";
import { SendEmailDialog } from "@/features/email-builder/components/send-email-dialog";

export function BuilderToolbar() {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSendOpen, setIsSendOpen] = useState(false);

  const template = useBuilderStore((state) => state.template);
  const renameTemplate = useBuilderStore((state) => state.renameTemplate);
  const undo = useBuilderStore((state) => state.undo);
  const redo = useBuilderStore((state) => state.redo);
  const canUndo = useBuilderStore((state) => state.past.length > 0);
  const canRedo = useBuilderStore((state) => state.future.length > 0);
  const isDirty = useBuilderStore((state) => state.isDirty);
  const syncPersisted = useBuilderStore((state) => state.syncPersisted);

  const saveTemplateMutation = useSaveTemplate();
  const canSend = !isUnsavedTemplateId(template.id) && !isDirty;

  function handleSave() {
    saveTemplateMutation.mutate(template, {
      onSuccess: (saved) => {
        // The first save assigns a server-generated id in place of the
        // client-side `tpl_...` placeholder; later saves keep PATCHing that
        // same id (see useSaveTemplate / isUnsavedTemplateId).
        syncPersisted({ id: saved.id, createdAt: saved.createdAt, updatedAt: saved.updatedAt });
        toast.success("Template saved");
      },
      onError: (error) => {
        toast.error(error instanceof Error ? error.message : "Couldn't save the template. Please try again.");
      },
    });
  }

  return (
    <>
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Input
            value={template.name}
            onChange={(e) => renameTemplate(e.target.value)}
            className="h-9 w-56 border-transparent bg-transparent px-2 font-display text-sm font-semibold shadow-none hover:border-border focus-visible:border-border"
            aria-label="Template name"
          />
          {isDirty && (
            <span className="font-mono-label text-[10px] uppercase text-muted-foreground">Unsaved</span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo} aria-label="Undo">
                <Undo2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Undo (⌘Z)</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo} aria-label="Redo">
                <Redo2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Redo (⇧⌘Z)</TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="mx-1 h-6" />

          <Button variant="outline" size="sm" onClick={() => setIsPreviewOpen(true)}>
            <Eye className="h-4 w-4" />
            Preview
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsSendOpen(true)}
                  disabled={!canSend}
                >
                  <Send className="h-4 w-4" />
                  Send
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>{canSend ? "Send via your connected Gmail account" : "Save the template first"}</TooltipContent>
          </Tooltip>
          <Button size="sm" onClick={handleSave} disabled={saveTemplateMutation.isPending}>
            {saveTemplateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save
          </Button>
        </div>
      </div>

      <PreviewDialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen} />
      {!isUnsavedTemplateId(template.id) && (
        <SendEmailDialog
          open={isSendOpen}
          onOpenChange={setIsSendOpen}
          templateId={template.id}
          defaultSubject={template.name}
        />
      )}
    </>
  );
}
