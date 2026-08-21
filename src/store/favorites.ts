import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { FAVORITES_STORAGE_KEY } from "@/lib/config";

interface FavoritesState {
  ids: number[];
  hydrated: boolean;
  toggleFavorite: (id: number) => void;
  removeFavorite: (id: number) => void;
  setHydrated: (hydrated: boolean) => void;
}

function sanitizeIds(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<number>();
  for (const entry of value) {
    if (typeof entry === "number" && Number.isInteger(entry) && entry > 0) {
      seen.add(entry);
    }
  }
  return [...seen];
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      ids: [],
      hydrated: false,
      toggleFavorite: (id) =>
        set((state) => ({
          ids: state.ids.includes(id)
            ? state.ids.filter((value) => value !== id)
            : [...state.ids, id],
        })),
      removeFavorite: (id) =>
        set((state) => ({ ids: state.ids.filter((value) => value !== id) })),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: FAVORITES_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({ ids: state.ids }),
      merge: (persisted, current) => ({
        ...current,
        ids: sanitizeIds((persisted as { ids?: unknown } | undefined)?.ids),
      }),
    },
  ),
);
