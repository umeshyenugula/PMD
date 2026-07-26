"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSendTemplate } from "@/features/email-builder/hooks/use-email-templates";
import { extractErrorMessage } from "@/lib/api/client";

interface SendEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templateId: string;
  defaultSubject: string;
}

/**
 * Sends the saved template through the caller's own connected Gmail account
 * (POST /email-templates/:id/send/, Part 4b — the delivery pipeline
 * INTEGRATION.md listed as pending). Only usable on an already-saved
 * template, since the backend renders from what's persisted.
 */
export function SendEmailDialog({ open, onOpenChange, templateId, defaultSubject }: SendEmailDialogProps) {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState(defaultSubject);
  const sendTemplateMutation = useSendTemplate();

  function handleSend() {
    if (!to.trim() || !subject.trim()) return;
    sendTemplateMutation.mutate(
      { id: templateId, to: to.trim(), subject: subject.trim() },
      {
        onSuccess: () => {
          toast.success(`Sent to ${to.trim()}`);
          onOpenChange(false);
          setTo("");
        },
        onError: (error) => toast.error(extractErrorMessage(error)),
      }
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Send email</DialogTitle>
          <DialogDescription>Sends through your connected Gmail account.</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">To</Label>
            <Input
              type="email"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="someone@example.com"
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Subject</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSend}
            disabled={sendTemplateMutation.isPending || !to.trim() || !subject.trim()}
          >
            {sendTemplateMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Send
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
