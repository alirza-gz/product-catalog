"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import {
  TOAST_DURATION_MS,
  useToastStore,
  type Toast as ToastData,
} from "@/store/toast";

const ANIMATION_MS = 250;

const VARIANT_ICON: Record<ToastData["variant"], React.ReactNode> = {
  success: (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-5">
      <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.7-9.3a1 1 0 0 0-1.4-1.4L9 10.6 7.7 9.3a1 1 0 0 0-1.4 1.4l2 2a1 1 0 0 0 1.4 0l4-4Z" clipRule="evenodd" />
    </svg>
  ),
  info: (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-5">
      <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a1 1 0 0 0 0 2v3a1 1 0 0 0 1 1h1a1 1 0 1 0 0-2v-3a1 1 0 0 0-1-1H9Z" clipRule="evenodd" />
    </svg>
  ),
};

const VARIANT_ICON_STYLES: Record<ToastData["variant"], string> = {
  success: "bg-emerald-50 text-emerald-600 ring-emerald-600/10",
  info: "bg-indigo-50 text-indigo-600 ring-indigo-600/10",
};

function ToastItem({ toast }: { toast: ToastData }) {
  const dismissToast = useToastStore((state) => state.dismissToast);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const enterId = requestAnimationFrame(() => setVisible(true));

    const exitId = setTimeout(() => setVisible(false), TOAST_DURATION_MS);
    const removeId = setTimeout(
      () => dismissToast(toast.id),
      TOAST_DURATION_MS + ANIMATION_MS,
    );

    return () => {
      cancelAnimationFrame(enterId);
      clearTimeout(exitId);
      clearTimeout(removeId);
    };
  }, [toast.id, dismissToast]);

  return (
    <li
      className={cn(
        "pointer-events-auto flex w-full items-start gap-3 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-elevated transition-all duration-[250ms] ease-out",
        visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset",
          VARIANT_ICON_STYLES[toast.variant],
        )}
      >
        {VARIANT_ICON[toast.variant]}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-sm font-semibold text-gray-900">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-sm leading-relaxed text-gray-500">
            {toast.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => dismissToast(toast.id)}
        aria-label="Dismiss notification"
        className="-mr-1 -mt-1 flex size-7 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="size-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="m6 6 8 8M14 6l-8 8" />
        </svg>
      </button>
    </li>
  );
}

export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-3 p-4 sm:inset-x-auto sm:bottom-auto sm:right-0 sm:top-16 sm:items-end sm:p-6"
    >
      <ul className="flex w-full max-w-sm flex-col gap-3">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </ul>
    </div>
  );
}
