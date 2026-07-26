"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useBuilderStore } from "@/features/email-builder/store/builder.store";
import { previewTemplate } from "@/features/email-builder/api/email-builder.api";
import { extractErrorMessage } from "@/lib/api/client";

interface PreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Shows the real, email-client-safe HTML the backend's rendering pipeline
 * produces (apps/email_templates/rendering.py) — not just an in-editor
 * approximation. Renders through the stateless `/email-templates/preview/`
 * endpoint so unsaved edits still preview correctly.
 */
export function PreviewDialog({ open, onOpenChange }: PreviewDialogProps) {
  const blocks = useBuilderStore((state) => state.template.blocks);
  const templateName = useBuilderStore((state) => state.template.name);

  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    previewTemplate(templateName, blocks)
      .then((res) => {
        if (!cancelled) setHtml(res.html);
      })
      .catch((err) => {
        if (!cancelled) setError(extractErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // Intentionally re-render only when the dialog opens, against whatever
    // the canvas holds at that moment — not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{templateName}</DialogTitle>
          <DialogDescription>
            Email-client-safe rendering — the same responsive HTML that gets saved and sent.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Rendering preview…
          </div>
        ) : error ? (
          <p className="py-10 text-center text-sm text-destructive">{error}</p>
        ) : blocks.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">Nothing to preview yet.</p>
        ) : (
          <iframe
            title="Email preview"
            srcDoc={html ?? ""}
            className="h-[70vh] w-full rounded-xl border border-border bg-white"
            sandbox=""
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
