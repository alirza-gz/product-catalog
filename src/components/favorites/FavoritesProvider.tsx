"use client";

import { useEffect, type ReactNode } from "react";
import { useFavoritesStore } from "@/store/favorites";

export function FavoritesProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const { persist: persistApi } = useFavoritesStore;
    const markHydrated = () => useFavoritesStore.getState().setHydrated(true);

    const unsubscribe = persistApi.onFinishHydration(markHydrated);
    void Promise.resolve(persistApi.rehydrate()).then(() => {
      if (persistApi.hasHydrated()) markHydrated();
    });

    return unsubscribe;
  }, []);

  return children;
}
