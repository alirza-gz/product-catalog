export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://dummyjson.com";

export const API_REVALIDATE_SECONDS = 300;

export const API_TIMEOUT_MS = 10_000;

export const PRODUCTS_PAGE_SIZE = 12;

export const SEARCH_DEBOUNCE_MS = 400;

export const FAVORITES_STORAGE_KEY = "producthub.favorites";
