import { create } from "zustand";
import { arrayMove } from "@dnd-kit/sortable";
import type { EmailBlock, EmailBlockType, EmailTemplate } from "@/features/email-builder/types";
import { createBlock, createEmptyTemplate, duplicateBlockData } from "@/features/email-builder/utils/block-factory";
import { MAX_HISTORY_ENTRIES } from "@/features/email-builder/constants/blocks";

interface BuilderState {
  template: EmailTemplate;
  selectedBlockId: string | null;
  past: EmailBlock[][];
  future: EmailBlock[][];
  /** True once the in-memory template diverges from what was last saved. */
  isDirty: boolean;

  loadTemplate: (template: EmailTemplate) => void;
  resetTemplate: () => void;
  renameTemplate: (name: string) => void;
  markSaved: () => void;
  /** After a successful save, adopts the server-assigned id/timestamps without disturbing undo history or selection. */
  syncPersisted: (persisted: Pick<EmailTemplate, "id" | "createdAt" | "updatedAt">) => void;

  addBlock: (type: EmailBlockType, atIndex?: number) => string;
  removeBlock: (blockId: string) => void;
  updateBlock: (blockId: string, patch: Partial<EmailBlock>) => void;
  duplicateBlock: (blockId: string) => void;
  reorderBlocks: (fromIndex: number, toIndex: number) => void;
  moveBlockToIndex: (blockId: string, toIndex: number) => void;

  selectBlock: (blockId: string | null) => void;

  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

/**
 * Every mutation goes through this so `past` always gets a snapshot of the
 * blocks array *before* the change, and `future` is cleared (a fresh edit
 * invalidates any redo stack). Keeping this as one helper is what keeps the
 * individual actions below one-liners instead of duplicating the history
 * bookkeeping in each.
 */
function withHistory(
  state: BuilderState,
  nextBlocks: EmailBlock[]
): Pick<BuilderState, "template" | "past" | "future" | "isDirty"> {
  const past = [...state.past, state.template.blocks].slice(-MAX_HISTORY_ENTRIES);
  return {
    template: { ...state.template, blocks: nextBlocks, updatedAt: new Date().toISOString() },
    past,
    future: [],
    isDirty: true,
  };
}

export const useBuilderStore = create<BuilderState>()((set, get) => ({
  template: createEmptyTemplate(),
  selectedBlockId: null,
  past: [],
  future: [],
  isDirty: false,

  loadTemplate: (template) => set({ template, selectedBlockId: null, past: [], future: [], isDirty: false }),

  resetTemplate: () =>
    set({ template: createEmptyTemplate(), selectedBlockId: null, past: [], future: [], isDirty: false }),

  renameTemplate: (name) =>
    set((state) => ({
      template: { ...state.template, name, updatedAt: new Date().toISOString() },
      isDirty: true,
    })),

  markSaved: () => set({ isDirty: false }),

  syncPersisted: (persisted) =>
    set((state) => ({
      template: { ...state.template, ...persisted },
      isDirty: false,
    })),

  addBlock: (type, atIndex) => {
    const block = createBlock(type);
    set((state) => {
      const blocks = [...state.template.blocks];
      const insertAt = atIndex ?? blocks.length;
      blocks.splice(insertAt, 0, block);
      return { ...withHistory(state, blocks), selectedBlockId: block.id };
    });
    return block.id;
  },

  removeBlock: (blockId) =>
    set((state) => {
      const blocks = state.template.blocks.filter((b) => b.id !== blockId);
      const selectedBlockId = state.selectedBlockId === blockId ? null : state.selectedBlockId;
      return { ...withHistory(state, blocks), selectedBlockId };
    }),

  updateBlock: (blockId, patch) =>
    set((state) => {
      const blocks = state.template.blocks.map((b) => {
        if (b.id !== blockId) return b;
        const merged = { ...b, ...patch, metadata: { ...b.metadata, updatedAt: new Date().toISOString() } };
        return merged as unknown as EmailBlock;
      });
      return withHistory(state, blocks);
    }),

  duplicateBlock: (blockId) =>
    set((state) => {
      const index = state.template.blocks.findIndex((b) => b.id === blockId);
      if (index === -1) return state;
      const block = state.template.blocks[index];
      if (!block) return state;
      const copy = duplicateBlockData(block);
      const blocks = [...state.template.blocks];
      blocks.splice(index + 1, 0, copy);
      return { ...withHistory(state, blocks), selectedBlockId: copy.id };
    }),

  reorderBlocks: (fromIndex, toIndex) =>
    set((state) => withHistory(state, arrayMove(state.template.blocks, fromIndex, toIndex))),

  moveBlockToIndex: (blockId, toIndex) =>
    set((state) => {
      const fromIndex = state.template.blocks.findIndex((b) => b.id === blockId);
      if (fromIndex === -1) return state;
      return withHistory(state, arrayMove(state.template.blocks, fromIndex, toIndex));
    }),

  selectBlock: (blockId) => set({ selectedBlockId: blockId }),

  undo: () =>
    set((state) => {
      const previous = state.past[state.past.length - 1];
      if (!previous) return state;
      return {
        template: { ...state.template, blocks: previous },
        past: state.past.slice(0, -1),
        future: [state.template.blocks, ...state.future],
        isDirty: true,
      };
    }),

  redo: () =>
    set((state) => {
      const next = state.future[0];
      if (!next) return state;
      return {
        template: { ...state.template, blocks: next },
        past: [...state.past, state.template.blocks],
        future: state.future.slice(1),
        isDirty: true,
      };
    }),

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,
}));
