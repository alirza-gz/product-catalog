"use client";

import { useMemo } from "react";
import { useToastStore, type ToastInput } from "@/store/toast";

export function useToast() {
  const addToast = useToastStore((state) => state.addToast);

  return useMemo(
    () => ({
      show: (toast: ToastInput) => addToast(toast),
      success: (title: string, description?: string) =>
        addToast({ title, description, variant: "success" }),
      info: (title: string, description?: string) =>
        addToast({ title, description, variant: "info" }),
    }),
    [addToast],
  );
}
