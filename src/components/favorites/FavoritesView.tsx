"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { RetryButton } from "@/components/common/RetryButton";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ProductGridSkeleton } from "@/components/products/ProductGridSkeleton";
import { useFavoritesStore } from "@/store/favorites";
import { ApiError } from "@/services/http";
import { getProductById } from "@/services/products/products.api";
import type { Product } from "@/services/products/products.types";

type LoadStatus = "loading" | "ready" | "error";

interface FavoritesData {
  status: LoadStatus;
  products: Product[];
  unavailableCount: number;
}

const initialData: FavoritesData = {
  status: "loading",
  products: [],
  unavailableCount: 0,
};

const HeartEmptyIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M21 8.7c0 6-6.9 10-9 11-2.1-1-9-5-9-11a4.6 4.6 0 0 1 9-1.5 4.6 4.6 0 0 1 9 1.5Z"
    />
  </svg>
);

export function FavoritesView() {
  const favoriteIds = useFavoritesStore((state) => state.ids);
  const hydrated = useFavoritesStore((state) => state.hydrated);
  const removeFavorite = useFavoritesStore((state) => state.removeFavorite);

  const [data, setData] = useState<FavoritesData>(initialData);
  const previousIdsRef = useRef<number[] | null>(null);
  const requestRef = useRef(0);

  const loadFavorites = useCallback(
    async (ids: number[]) => {
      const requestId = ++requestRef.current;
      setData((previous) => ({ ...previous, status: "loading" }));

      const results = await Promise.allSettled(
        ids.map((id) => getProductById(id)),
      );
      if (requestRef.current !== requestId) return;

      const products: Product[] = [];
      const unavailableIds: number[] = [];
      let failedCount = 0;

      results.forEach((result, index) => {
        if (result.status === "fulfilled") {
          products.push(result.value);
        } else if (
          result.reason instanceof ApiError &&
          result.reason.status === 404
        ) {
          unavailableIds.push(ids[index]);
        } else {
          failedCount += 1;
        }
      });

      unavailableIds.forEach((id) => removeFavorite(id));

      if (products.length === 0 && failedCount > 0) {
        setData({ status: "error", products: [], unavailableCount: 0 });
        return;
      }
      setData({ status: "ready", products, unavailableCount: unavailableIds.length });
    },
    [removeFavorite],
  );

  useEffect(() => {
    if (!hydrated) return;

    const previousIds = previousIdsRef.current;
    previousIdsRef.current = favoriteIds;

    if (favoriteIds.length === 0) return;

    const isPureRemoval =
      previousIds !== null &&
      previousIds.length > favoriteIds.length &&
      favoriteIds.every((id) => previousIds.includes(id));
    if (isPureRemoval) return;

    void loadFavorites(favoriteIds);
  }, [hydrated, favoriteIds, loadFavorites]);

  const visibleProducts = data.products.filter((product) =>
    favoriteIds.includes(product.id),
  );

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          Your Favorites
        </h1>
        <p className="mt-2 text-base text-gray-500">
          {data.status === "ready" && visibleProducts.length > 0
            ? `${visibleProducts.length} saved product${visibleProducts.length === 1 ? "" : "s"}`
            : "Products you love, saved locally on this device."}
        </p>
      </header>

      {!hydrated || (data.status === "loading" && favoriteIds.length > 0) ? (
        <ProductGridSkeleton count={Math.min(favoriteIds.length || 4, 8)} />
      ) : data.status === "error" ? (
        <ErrorState
          title="Failed to load favorites"
          message="Something went wrong while loading your favorite products. Please try again."
          action={
            <RetryButton onRetry={() => void loadFavorites(favoriteIds)}>
              Try Again
            </RetryButton>
          }
        />
      ) : visibleProducts.length === 0 ? (
        <EmptyState
          icon={HeartEmptyIcon}
          title="Your favorites are empty"
          description="Save products you love while browsing the catalog — they’ll be waiting for you here."
          action={
            <Link href="/products" className="btn-primary">
              Explore Products
            </Link>
          }
        />
      ) : (
        <div className="animate-fade-in space-y-6">
          {data.unavailableCount > 0 && (
            <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800" role="status">
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="mt-px size-4 shrink-0">
                <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a1 1 0 0 0 0 2v3a1 1 0 0 0 1 1h1a1 1 0 1 0 0-2v-3a1 1 0 0 0-1-1H9Z" clipRule="evenodd" />
              </svg>
              <span>
                {data.unavailableCount} saved product
                {data.unavailableCount === 1 ? " was" : "s were"} no longer
                available and {data.unavailableCount === 1 ? "has" : "have"} been
                removed from your favorites.
              </span>
            </p>
          )}
          <ProductGrid products={visibleProducts} />
        </div>
      )}
    </div>
  );
}
