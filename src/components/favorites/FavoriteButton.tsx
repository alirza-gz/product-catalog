"use client";

import type { ButtonHTMLAttributes } from "react";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/lib/utils";
import { useFavoritesStore } from "@/store/favorites";

interface FavoriteButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  productId: number;
  variant?: "card" | "detail";
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      className="size-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 8.7c0 6-6.9 10-9 11-2.1-1-9-5-9-11a4.6 4.6 0 0 1 9-1.5 4.6 4.6 0 0 1 9 1.5Z"
      />
    </svg>
  );
}

export function FavoriteButton({
  productId,
  variant = "card",
  className,
  ...buttonProps
}: FavoriteButtonProps) {
  const hydrated = useFavoritesStore((state) => state.hydrated);
  const isFavorite = useFavoritesStore((state) => state.ids.includes(productId));
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite);
  const toast = useToast();

  const label = isFavorite ? "Remove from favorites" : "Add to favorites";

  function handleToggle() {
    toggleFavorite(productId);
    if (isFavorite) {
      toast.info("Removed from favorites", "Product removed from your favorites.");
    } else {
      toast.success("Added to favorites", "Product saved to your favorites.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={!hydrated}
      aria-pressed={isFavorite}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center justify-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2",
        variant === "card"
          ? "size-9 rounded-full bg-white/90 text-gray-400 shadow-sm backdrop-blur hover:bg-white hover:text-rose-500 disabled:hover:text-gray-400"
          : "gap-2 self-start rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:border-rose-200 hover:text-rose-600",
        isFavorite && variant === "card" && "text-rose-500",
        isFavorite && variant === "detail" && "border-rose-200 bg-rose-50 text-rose-600",
        "disabled:cursor-not-allowed",
        className,
      )}
      {...buttonProps}
    >
      <HeartIcon filled={isFavorite} />
      {variant === "detail" && (
        <span>{isFavorite ? "Remove from Favorites" : "Add to Favorites"}</span>
      )}
      {!hydrated && <span className="sr-only">Favorites are still loading</span>}
    </button>
  );
}
