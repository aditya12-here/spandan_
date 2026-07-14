/**
 * UI Store — transient UI state (toasts, modal stack, ephemeral overlays).
 *
 * Decision D-13. Does NOT persist. Resets on every reload.
 */

import { create } from 'zustand';

export type ToastKind = 'info' | 'success' | 'warning' | 'error';

export interface Toast {
  id: string;
  kind: ToastKind;
  title: string;
  body?: string;
  /** When this toast should be auto-dismissed (epoch ms). 0 = sticky. */
  expiresAt: number;
}

export interface Modal {
  id: string;
  /** Optional data the modal needs. Caller-defined. */
  data?: unknown;
}

interface UiState {
  toasts: Toast[];
  modals: Modal[];
  pushToast: (toast: Omit<Toast, 'id' | 'expiresAt'> & { ttlMs?: number }) => string;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
  openModal: (modal: Omit<Modal, 'id'>) => string;
  closeModal: (id: string) => void;
  closeAllModals: () => void;
}

let counter = 0;
function nextId(prefix: string): string {
  counter = (counter + 1) % 1_000_000;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString(36)}`;
}

const initialState = {
  toasts: [] as Toast[],
  modals: [] as Modal[],
};

const DEFAULT_TTL_MS = 5_000;

export const useUiStore = create<UiState>((set) => ({
  ...initialState,

  pushToast: (toast) => {
    const id = nextId('toast');
    const ttl = toast.ttlMs ?? DEFAULT_TTL_MS;
    set((s) => ({
      toasts: [...s.toasts, { ...toast, id, expiresAt: ttl > 0 ? Date.now() + ttl : 0 }],
    }));
    return id;
  },

  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  clearToasts: () => set({ toasts: [] }),

  openModal: (modal) => {
    const id = nextId('modal');
    set((s) => ({ modals: [...s.modals, { ...modal, id }] }));
    return id;
  },

  closeModal: (id) =>
    set((s) => ({ modals: s.modals.filter((m) => m.id !== id) })),

  closeAllModals: () => set({ modals: [] }),
}));

/** Re-export for convenience. */
export type { UiState };

/** Re-export the `get()` reference for advanced use cases. */
export const getUiState = () => useUiStore.getState();