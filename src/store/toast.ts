import { create } from "zustand";

export type ToastVariant = "success" | "info";

export interface Toast {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
}

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
}

export const TOAST_DURATION_MS = 3000;

interface ToastState {
  toasts: Toast[];
  addToast: (toast: ToastInput) => number;
  dismissToast: (id: number) => void;
}

let nextId = 0;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: ({ title, description, variant = "success" }) => {
    const id = ++nextId;
    set((state) => ({
      toasts: [...state.toasts, { id, title, description, variant }],
    }));
    return id;
  },
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));
