import { PRODUCTS_PAGE_SIZE } from "@/lib/config";
import type { SortField, SortOrder } from "@/services/products/products.types";

export interface SortOption {
  slug: string;
  label: string;
  sortBy?: SortField;
  order?: SortOrder;
}

export const SORT_OPTIONS: readonly SortOption[] = [
  { slug: "default", label: "Default" },
  { slug: "price-asc", label: "Price: Low to High", sortBy: "price", order: "asc" },
  { slug: "price-desc", label: "Price: High to Low", sortBy: "price", order: "desc" },
  { slug: "rating-desc", label: "Rating: High to Low", sortBy: "rating", order: "desc" },
  { slug: "title-asc", label: "Title: A to Z", sortBy: "title", order: "asc" },
  { slug: "title-desc", label: "Title: Z to A", sortBy: "title", order: "desc" },
];

export const DEFAULT_SORT = SORT_OPTIONS[0];

const MAX_PAGE = 10_000;
const MAX_SEARCH_LENGTH = 100;
const CATEGORY_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Fully validated listing state, derived from the URL search params. */
export interface ListingQuery {
  page: number;
  search: string;
  category: string;
  sort: SortOption;
  limit: number;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Parses and sanitizes URL search params into a validated ListingQuery. */
export function parseListingQuery(searchParams: RawSearchParams): ListingQuery {
  const pageValue = Number.parseInt(firstValue(searchParams.page) ?? "1", 10);
  const page = Number.isFinite(pageValue)
    ? Math.min(Math.max(pageValue, 1), MAX_PAGE)
    : 1;

  const search = (firstValue(searchParams.search) ?? "")
    .trim()
    .slice(0, MAX_SEARCH_LENGTH);

  const rawCategory = (firstValue(searchParams.category) ?? "")
    .trim()
    .toLowerCase();
  const category = CATEGORY_SLUG_PATTERN.test(rawCategory) ? rawCategory : "";

  const sortSlug = firstValue(searchParams.sort) ?? "";
  const sort = SORT_OPTIONS.find((option) => option.slug === sortSlug) ?? DEFAULT_SORT;

  return { page, search, category, sort, limit: PRODUCTS_PAGE_SIZE };
}

/** Serializes a ListingQuery back into clean URL params (defaults omitted). */
export function toListingParams(query: ListingQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.page > 1) params.set("page", String(query.page));
  if (query.search) params.set("search", query.search);
  if (query.category) params.set("category", query.category);
  if (query.sort.slug !== DEFAULT_SORT.slug) params.set("sort", query.sort.slug);
  return params;
}

export interface ListingQueryChange {
  page?: number;
  search?: string;
  category?: string;
  sort?: string;
}

function applyParam(
  params: URLSearchParams,
  key: string,
  value: string | undefined,
): void {
  if (value === undefined || value === "" || value === DEFAULT_SORT.slug) {
    params.delete(key);
  } else {
    params.set(key, value);
  }
}

export function buildListingHref(
  changes: ListingQueryChange,
  currentParams?: URLSearchParams,
): string {
  const params = new URLSearchParams(currentParams?.toString() ?? "");
  applyParam(
    params,
    "page",
    changes.page === undefined ? undefined : changes.page <= 1 ? "" : String(changes.page),
  );
  applyParam(params, "search", changes.search === undefined ? undefined : changes.search.trim());
  applyParam(params, "category", changes.category);
  applyParam(params, "sort", changes.sort);
  const queryString = params.toString();
  return queryString ? `/products?${queryString}` : "/products";
}
