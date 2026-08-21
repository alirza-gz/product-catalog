"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RetryButton } from "@/components/common/RetryButton";
import { useDebounce } from "@/hooks/useDebounce";
import { SEARCH_DEBOUNCE_MS } from "@/lib/config";
import {
  buildListingHref,
  SORT_OPTIONS,
  type ListingQueryChange,
} from "@/lib/product-query";
import { cn } from "@/lib/utils";
import type { Category } from "@/services/products/products.types";

interface ProductsToolbarProps {
  categories: Category[];
  categoriesError?: boolean;
}

const selectClasses =
  "form-control cursor-pointer appearance-none pl-3.5 pr-9 font-medium";

const SearchIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.3-4.3M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
  </svg>
);

const ChevronIcon = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-gray-400">
    <path strokeLinecap="round" strokeLinejoin="round" d="m6 8 4 4 4-4" />
  </svg>
);

export function ProductsToolbar({
  categories,
  categoriesError = false,
}: ProductsToolbarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchInputId = useId();
  const categorySelectId = useId();
  const sortSelectId = useId();

  const urlSearch = searchParams.get("search") ?? "";
  const urlCategory = searchParams.get("category") ?? "";
  const urlSort = searchParams.get("sort") ?? "default";

  const [inputState, setInputState] = useState({ urlSearch, value: urlSearch });
  const inputValue = inputState.urlSearch === urlSearch ? inputState.value : urlSearch;
  const setInputValue = (value: string) => setInputState({ urlSearch, value });

  const debouncedSearch = useDebounce(inputValue, SEARCH_DEBOUNCE_MS);
  const isTyping = inputValue !== urlSearch;

  useEffect(() => {
    const nextSearch = debouncedSearch.trim();
    if (nextSearch === urlSearch) return;
    router.replace(buildListingHref({ search: nextSearch, page: 1 }, searchParams), {
      scroll: false,
    });
  }, [debouncedSearch, urlSearch, router, searchParams]);

  function commitSearch(nextSearch: string) {
    setInputState({ urlSearch, value: nextSearch });
    if (nextSearch === urlSearch) return;
    router.replace(buildListingHref({ search: nextSearch, page: 1 }, searchParams), {
      scroll: false,
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    commitSearch(inputValue.trim());
  }

  function updateFilters(changes: ListingQueryChange) {
    router.push(
      buildListingHref({ ...changes, page: 1 }, searchParams),
      { scroll: false },
    );
  }

  const categoryDisabled = urlSearch !== "" || categoriesError;

  return (
    <section aria-label="Product filters" className="surface-card p-3 sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <form onSubmit={handleSubmit} className="relative flex-1">
          <label htmlFor={searchInputId} className="sr-only">
            Search products
          </label>
          {SearchIcon}
          <input
            id={searchInputId}
            type="search"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder="Search products…"
            autoComplete="off"
            className={cn(
              "form-control pl-11 pr-11 [&::-webkit-search-cancel-button]:hidden",
              isTyping && "border-indigo-400 ring-4 ring-indigo-500/10",
            )}
          />
          {isTyping ? (
            <span
              aria-hidden="true"
              className="absolute right-3.5 top-1/2 size-4 -translate-y-1/2 animate-spin rounded-full border-2 border-gray-200 border-t-indigo-500"
            />
          ) : (
            inputValue !== "" && (
              <button
                type="button"
                onClick={() => {
                  setInputValue("");
                  commitSearch("");
                }}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="size-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m6 6 8 8M14 6l-8 8" />
                </svg>
              </button>
            )
          )}
        </form>

        <div className="grid grid-cols-2 gap-3 lg:w-auto lg:flex-none">
          <div className="relative lg:w-52">
            <label htmlFor={categorySelectId} className="sr-only">
              Filter by category
            </label>
            <select
              id={categorySelectId}
              value={urlCategory}
              onChange={(event) => updateFilters({ category: event.target.value })}
              disabled={categoryDisabled}
              title={
                urlSearch !== ""
                  ? "Clear the search to filter by category"
                  : undefined
              }
              className={selectClasses}
            >
              <option value="">
                {categoriesError ? "Categories unavailable" : "All Categories"}
              </option>
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
            {ChevronIcon}
          </div>
          <div className="relative lg:w-52">
            <label htmlFor={sortSelectId} className="sr-only">
              Sort products
            </label>
            <select
              id={sortSelectId}
              value={urlSort}
              onChange={(event) => updateFilters({ sort: event.target.value })}
              className={selectClasses}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.slug} value={option.slug}>
                  {option.label}
                </option>
              ))}
            </select>
            {ChevronIcon}
          </div>
        </div>
      </div>

      {categoriesError && (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-rose-600">
          Couldn’t load categories. Search and sorting still work.
          <RetryButton className="px-2.5 py-1 text-xs">Retry</RetryButton>
        </p>
      )}

      {urlSearch !== "" && urlCategory !== "" && (
        <p className="mt-3 flex items-start gap-1.5 text-xs text-amber-700" role="status">
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="mt-px size-4 shrink-0">
            <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a1 1 0 0 0 0 2v3a1 1 0 0 0 1 1h1a1 1 0 1 0 0-2v-3a1 1 0 0 0-1-1H9Z" clipRule="evenodd" />
          </svg>
          The category filter resumes once the search is cleared — the product
          API cannot combine both in one request.
        </p>
      )}
    </section>
  );
}
