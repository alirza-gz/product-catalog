# ProductHub – Product Catalog

A production-quality product catalog built with **Next.js 16**, **TypeScript**, and **Tailwind CSS v4**, backed entirely by the public [DummyJSON](https://dummyjson.com) Products API. No custom backend, no database — the app demonstrates how far a modern App Router frontend can go with Server Components, URL-driven state, and a small, deliberate client layer.

---

## Project Overview

ProductHub is a product discovery experience: users can browse the full catalog, search products, filter by category, sort by price/rating/title, page through results, open a rich detail page for any product, and save favorites that persist across refreshes on their device.

Everything that _can_ run on the server does: search, filtering, sorting, and pagination are all resolved server-side against the DummyJSON API and streamed to the browser via React Suspense. The only client-side state is the interactivity that genuinely needs it — the search input, the image gallery, and the favorites list.

---

## Features

- **Product listing** — Server-rendered, paginated grid (12 products per page) with a responsive 1/2/3/4-column layout.
- **Search** — Debounced (400 ms) full-text search that keeps keystrokes out of the API, with a live loading spinner and a clear button.
- **Category filtering** — Categories are fetched dynamically from the API and shown in a dropdown. (The DummyJSON search endpoint ignores category, so the category filter is disabled while a search is active and the limitation is surfaced honestly in the UI.)
- **Sorting** — Price (low→high / high→low), rating (high→low), and title (A→Z / Z→A), delegated to the API's `sortBy`/`order` parameters.
- **Pagination** — API-level pagination using `limit` and `skip` instead of fetching all products. Collapses long page ranges (e.g. `1 … 4 5 6 … 17`) and renders as plain links so it works without JavaScript.
- **Product details** — Image gallery, pricing with discount calculation, rating, availability, full spec sheet (brand, SKU, weight, dimensions, shipping, warranty, returns), tags, and customer reviews.
- **Favorites** — Toggle favorites from any card or the detail page; a live count badge appears in the header.
- **localStorage persistence** — Favorites survive refreshes. Only product **IDs** are stored, never full product objects. Corrupted storage is recovered from gracefully.
- **Responsive UI** — Mobile-first layout tuned from 320 px phones up to wide desktops, with adaptive navigation, filter controls, and typography.
- **Loading / error / empty states** — Dedicated shimmer skeletons that match the real components, user-friendly error panels with retry, and contextual empty states for every scenario (no search results, empty category, empty favorites, 404s).

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Framework | **Next.js 16** (App Router, Turbopack, Server Components) | Server-first rendering, streaming Suspense, file-based routing, and built-in image/metadata optimization. |
| Language | **TypeScript** (strict, no `any`) | Compile-time safety across the API contract, domain types, and component props. |
| Styling | **Tailwind CSS v4** | Utility-first styling with a small token-based design system defined in `globals.css`. |
| Client state | **Zustand 5** (with `persist` middleware) | Minimal global store for favorites only — see Technical Decisions below. |
| Data fetching | **Server Components + React Suspense** | No SWR/React Query needed; the server owns catalog data. |
| Data source | **DummyJSON Products API** | A public, backend-free products API. |

### Why each piece

- **Next.js** gives us Server Components (zero client JS for most of the UI), streaming via Suspense, `next/image` optimization, per-route metadata, and conventional `loading.tsx` / `error.tsx` / `not-found.tsx` boundaries.
- **TypeScript** models the DummyJSON response shape once (`products.types.ts`) and reuses it everywhere, so the `Product` shape is never duplicated or guessed.
- **Tailwind CSS v4** handles all styling. Repeated patterns (buttons, surfaces, form controls) are extracted into a handful of `@layer components` classes to avoid class duplication without building an oversized design system.
- **Zustand** stores exactly one thing — the list of favorite IDs — with `persist` writing to localStorage.
- **DummyJSON** provides listing, search, category, and detail endpoints, so no backend is required.

---

## Installation

```bash
npm install
```

Optionally, override the API base URL by copying `.env.example` and setting `NEXT_PUBLIC_API_BASE_URL`. It defaults to `https://dummyjson.com`.

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `/` redirects to `/products`.

## Production

```bash
npm run build
npm run start
```

## Linting

```bash
npm run lint
```

---

## API

All requests go through `src/services/http.ts`, a typed `fetch` wrapper that handles timeouts, HTTP error parsing, and response validation. Components never call `fetch` directly.

| Endpoint | Purpose |
|---|---|
| `GET /products?limit=&skip=&sortBy=&order=` | Paginated, sorted listing |
| `GET /products/search?q=&limit=&skip=&sortBy=&order=` | Text search (paginated) |
| `GET /products/category/{slug}?limit=&skip=&sortBy=&order=` | Category-filtered listing |
| `GET /products/categories` | Category list (slug + name) |
| `GET /products/{id}` | Single product detail |

The service layer (`products.api.ts`) decides which of the three listing endpoints satisfies a given combination of parameters: search takes precedence over category (the search endpoint ignores category), and the plain `/products` endpoint is used otherwise.

---

## Architecture

### Folder structure

```
src/
  app/                         # Next.js App Router
    page.tsx                   # / → redirects to /products
    layout.tsx                 # Root layout: fonts, Header, Footer, FavoritesProvider, skip link
    error.tsx                  # Global runtime error boundary
    not-found.tsx              # Global 404
    globals.css                # Design tokens + component classes + animations
    favorites/
      page.tsx                 # Favorite products page
    products/
      page.tsx                 # Listing route (Server Component, reads searchParams)
      [id]/
        page.tsx               # Product detail (dynamic, server-rendered)
        loading.tsx            # Detail skeleton (Suspense fallback)
        not-found.tsx          # Product-specific 404
  components/
    common/                    # EmptyState, ErrorState, RetryButton, Pagination, StarRating,
                               # Icons
    favorites/                 # FavoritesProvider, FavoriteButton, FavoritesView
    filters/                   # ProductsToolbar (search + category + sort) + skeleton
    layout/                    # Header, NavLinks, Footer
    products/                  # ProductCard, ProductGrid, ProductGallery, ProductDetails,
                               # ProductReviews, ProductResults, and matching skeletons
    ui/                        # Toast
  hooks/
    useDebounce.ts             # Generic debounce hook
    useToast.ts                # Toast hook
  lib/
    config.ts                  # Centralized config (API URL, timeouts, page size, debounce)
    utils.ts                   # cn(), price/date formatting, discount calculation
    product-query.ts           # URL param parsing/serialization + sort options
  services/
    http.ts                    # Typed fetch wrapper + ApiError class
    products/
      products.api.ts          # getProducts, getProductById, getCategories
      products.types.ts        # Product, Review, Category, query types
  store/
    favorites.ts               # Zustand store (persist to localStorage, sanitized on load)
    toast.ts                   # Zustand store (toast)
```

### API / service layer

Data access is isolated in three layers so UI code never touches transport concerns:

1. **`http.ts`** — a single `apiRequest<T>()` wrapper around `fetch`. It applies a request timeout via `AbortSignal.timeout`, enables Next.js data caching (`next.revalidate`), maps HTTP status codes and network failures to a normalized `ApiError`, and validates that the response parses as JSON.
2. **`products.api.ts`** — domain functions (`getProducts`, `getProductById`, `getCategories`) that know which DummyJSON endpoint to call and how to build its query string.
3. **`products.types.ts`** — the single definition of the `Product`, `Review`, `Category`, and query types.

### State management

State lives at the smallest scope that is correct for it:

| State | Where it lives | Why |
|---|---|---|
| Products / categories | Server (fetched in Server Components) | Server-owned data; no client cache needed. |
| Search / category / sort / page | **URL query string** | Shareable, survives refresh, back/forward works. |
| Favorites | **Zustand** (global, persisted) | Needed across cards, detail, header, and the favorites page. |
| Search input value, gallery selection | **Local component state** | Purely ephemeral UI interactivity. |

### Server vs Client Components

The default is a Server Component. Client components are opt-in islands, kept as small as possible:

- **Server:** `ProductsPage`, `ProductResults`, `ProductCard`, `ProductDetails`, `ProductReviews`, `ProductGrid`, `Pagination`, `EmptyState`, `ErrorState`, `Header`, `Footer`.
- **Client (`"use client"`):** `ProductsToolbar` (search/filter inputs), `ProductGallery` (image selection), `FavoriteButton` and `FavoritesView` (store access), `NavLinks` (active route + count), `RetryButton` (`router.refresh`), and `FavoritesProvider`.

A product card, for example, is a Server Component; its only interactive part — the favorite toggle — is an isolated client island. The page is never made client-side just because one small piece needs interactivity.

### Favorites architecture

- The Zustand store holds a single `ids: number[]` array — the **one source of truth** for favorites.
- `FavoriteButton` is the only component that writes favorites; cards, the detail page, and the favorites view all reuse it.
- The favorites page (`FavoritesView`) reads the IDs from the store and fetches each product **in parallel** with `Promise.allSettled`. Pure removals narrow the visible list locally without refetching, and IDs that return 404 are pruned from the store automatically.

### URL query state

The URL is the single source of truth for the listing. `product-query.ts` provides:

- `parseListingQuery()` — parses and **sanitizes** raw search params (clamps page numbers, validates the category slug against a pattern, caps search length, resolves the sort slug) into a fully-typed `ListingQuery`.
- `buildListingHref()` / `toListingParams()` — serialize state back into clean, canonical URLs (page 1, empty values, and the default sort are omitted).

Because state is in the URL, the toolbar controls simply write to it and read back from it — no client-side syncing effects, and every filter combination is a shareable link.

---

## Technical Decisions

**Why Zustand (not Context or Redux)?**
Favorites are the only genuinely global client state. Context would re-render every consumer on each change and requires manual persistence wiring; Redux is far too much ceremony for a single ID array. Zustand offers selector-based subscriptions (components only re-render when the slice they read changes) and a first-class `persist` middleware for localStorage. Everything else lives in the URL or local state, so the global store stays intentionally tiny.

**Why the API logic is separated into a service layer.**
Keeping `fetch`, error normalization, timeouts, and endpoint selection out of components means the UI only ever deals with typed data or a normalized `ApiError`. It also makes the data source swappable (via `NEXT_PUBLIC_API_BASE_URL`) and keeps the `Product` type defined exactly once.

**Why localStorage stores IDs, not full products.**
Product data (price, stock, availability) goes stale; storing full objects would show outdated information and bloat storage. Storing just IDs keeps the payload tiny and guarantees the favorites page always renders **fresh** data fetched by ID.

**How hydration issues are handled.**
The persisted store uses `skipHydration: true`, so both the server render and the first client render start from the same empty state — no mismatch. `FavoritesProvider` then rehydrates from localStorage after mount and flips a `hydrated` flag. UI that depends on favorites (the count badge, the favorite button's disabled state) waits for `hydrated`, avoiding a flash of incorrect state. On top of that, a `merge` step **sanitizes** whatever comes out of localStorage — non-arrays, duplicates, non-integer or negative values are all discarded — so corrupted storage can never crash the app or produce duplicate favorites.

**Why search is debounced.**
Firing a request on every keystroke wastes bandwidth and produces flickering, out-of-order results. A 400 ms debounce collapses a burst of typing into one request. The committed term is written to the URL with `router.replace` (not `push`), so typing doesn't pollute the browser history stack.

**Why pagination uses API `limit` and `skip`.**
The catalog has ~194 products; fetching all of them to paginate on the client would waste bandwidth and slow the initial load. Requesting only the 12 items for the current page (`limit=12`, `skip=(page-1)*12`) keeps each response small and pushes the work to the API where it belongs.

**Why the Server/Client Component boundaries were chosen.**
Rendering the catalog on the server ships less JavaScript, improves first paint, and lets data fetching happen close to the source with built-in caching. Interactivity that truly needs the browser (controlled inputs, store access, image selection) is carved into the smallest possible client islands, so pages stay mostly server-rendered.

**Why request-scoped caching on the detail page.**
`getProductById` is wrapped in React's `cache()` so `generateMetadata` and the page body share a single fetch per request instead of duplicating it.

---

## Error Handling

Failures are normalized and surfaced without ever exposing raw technical errors:

- **Transport layer** — `apiRequest` maps network failures and non-OK responses to an `ApiError` carrying a status code and a friendly message (404 → "not found", 429 → "too many requests", 5xx → "server unavailable"). Timeouts are enforced with `AbortSignal.timeout`.
- **Listing** — if the products request fails, `ProductResults` renders an `ErrorState` with a **Try Again** button (`router.refresh()` re-runs the server fetch). Categories are fetched in their **own** Suspense boundary, so a failed categories request degrades gracefully — search and sorting keep working and the toolbar shows a retry affordance.
- **Detail page** — a 404 triggers Next.js `notFound()` (rendering the product-specific 404); other errors render a retryable error panel. Invalid IDs (`/products/not-a-number`) are rejected before any request is made.
- **Favorites** — per-product fetches use `Promise.allSettled`; 404s are pruned and reported ("N products were no longer available"), and a total failure shows a retryable error.
- **Stale pagination** — if a URL points past the last valid page (e.g. after changing filters), the user is redirected to the last real page instead of seeing an empty screen.
- **Global** — `app/error.tsx` catches unexpected runtime errors, and `app/not-found.tsx` handles unknown routes.

---

## Responsive Design

The layout is mobile-first and tuned across the full range of common breakpoints (320 → 1920 px):

- **Product grid** — 1 column on phones, 2 on small tablets (`sm`), 3 on laptops (`lg`), 4 on wide screens (`xl`), with consistent spacing tokens.
- **Header/nav** — the brand mark and wordmark stay compact; nav items collapse to icons on small screens (labels appear from `sm` up) to preserve comfortable touch targets. The favorites count badge remains visible.
- **Toolbar** — search and the category/sort selects stack vertically on mobile (selects in a 2-column row) and align into a single row on desktop.
- **Product details** — a single stacked column on mobile; a two-column layout with a sticky gallery from `lg` up.
- **Typography & spacing** — headings and section padding scale up at larger breakpoints so mobile feels intentionally designed rather than a shrunk desktop page.
- **Images** — `next/image` with `fill` + `object-contain` and correct `sizes` hints prevents layout shift and distortion at every width.

---

## Accessibility

- Semantic HTML (`header`, `nav`, `main`, `article`, `dl`, breadcrumb `ol`), a skip-to-content link, and labelled landmarks.
- Visible focus rings on every interactive element, full keyboard navigation, and `aria-current` on active nav/pagination items.
- Accessible names on icon-only controls (favorite toggle, clear search, pagination arrows), `aria-pressed` on the favorite button, `aria-live` on the results count, and meaningful `alt` text on product images.
- Respects `prefers-reduced-motion` — skeleton shimmer and transitions are disabled for users who opt out.

---

## Future Improvements

- **Optimistic detail navigation** — prefetch product data on card hover for instant detail loads.
- **Filter enhancements** — price range, rating, and brand filters, plus multi-select categories (would require client-side merging given the API's single-category limitation).
- **Favorites sync** — optional account-based sync so favorites follow users across devices (currently device-local by design).
- **Testing** — unit tests for `product-query` parsing and the favorites store, plus end-to-end coverage (Playwright) for search/filter/pagination flows.
- **Cart / checkout** — extend the discovery experience into a purchase flow.
- **Analytics & observability** — track search terms and error rates to guide UX decisions.
- **Internationalization** — the price/date formatters already pin an explicit locale; a full i18n layer could build on that.


---

## Web App Demo
### [🌐 See Online Product Catalog Web App](https://product-catalog-next-app.netlify.app)

