"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGenerateBlockCopy } from "@/features/email-builder/hooks/use-ai-generate";
import { extractErrorMessage } from "@/lib/api/client";

const TONES = ["friendly", "professional", "playful", "urgent"] as const;
type Tone = (typeof TONES)[number];

interface AIGenerateButtonProps {
  /** Which block type this copy is for — shapes the prompt on the backend (see ai_content.py). */
  blockType: "heading" | "text" | "button";
  /** Called with the generated copy; the caller decides which field it lands in. */
  onInsert: (text: string) => void;
}

/**
 * "Generate with AI" control shown in the text/heading/button property
 * panels. Calls POST /email-templates/ai/generate/ (Groq, Part 4b) and
 * drops the result straight into the block being edited — the user can
 * still hand-edit it afterward, nothing is auto-saved.
 */
export function AIGenerateButton({ blockType, onInsert }: AIGenerateButtonProps) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [tone, setTone] = useState<Tone>("friendly");
  const generate = useGenerateBlockCopy();

  function handleGenerate() {
    if (!prompt.trim()) return;
    generate.mutate(
      { blockType, prompt, tone },
      {
        onSuccess: (content) => {
          onInsert(content);
          setOpen(false);
          setPrompt("");
          toast.success("Copy generated");
        },
        onError: (error) => toast.error(extractErrorMessage(error)),
      }
    );
  }

  return (
    <>
      <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => setOpen(true)}>
        <Sparkles className="h-3.5 w-3.5" />
        Generate with AI
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Generate {blockType} copy</DialogTitle>
            <DialogDescription>
              Describe what this block should say — Groq drafts it, you keep editorial control.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">What should it say?</Label>
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Announce our summer sale, 20% off through Sunday"
                rows={3}
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Tone</Label>
              <Select value={tone} onValueChange={(v) => setTone(v as Tone)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TONES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleGenerate} disabled={generate.isPending || !prompt.trim()}>
              {generate.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Generate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
