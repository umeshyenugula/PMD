import { useEffect } from "react";
import { useBuilderStore } from "@/features/email-builder/store/builder.store";

const EDITABLE_TAGS = new Set(["INPUT", "TEXTAREA"]);

/**
 * Global-ish shortcuts for the builder route only (mounted by the workspace,
 * unmounted on navigation away). Skips firing while the user is typing in a
 * form field so Cmd/Ctrl+Z still works for native text undo there.
 */
export function useBuilderShortcuts() {
  const undo = useBuilderStore((state) => state.undo);
  const redo = useBuilderStore((state) => state.redo);
  const removeBlock = useBuilderStore((state) => state.removeBlock);
  const selectedBlockId = useBuilderStore((state) => state.selectedBlockId);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isEditingField = !!target && (EDITABLE_TAGS.has(target.tagName) || target.isContentEditable);

      const isMeta = event.metaKey || event.ctrlKey;

      if (isMeta && event.key.toLowerCase() === "z" && !isEditingField) {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if ((event.key === "Delete" || event.key === "Backspace") && !isEditingField && selectedBlockId) {
        event.preventDefault();
        removeBlock(selectedBlockId);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo, removeBlock, selectedBlockId]);
}
