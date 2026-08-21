import Link from "next/link";
import { redirect } from "next/navigation";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Pagination } from "@/components/common/Pagination";
import { RetryButton } from "@/components/common/RetryButton";
import {
  buildListingHref,
  toListingParams,
  type ListingQuery,
} from "@/lib/product-query";
import { ApiError } from "@/services/http";
import { getProducts } from "@/services/products/products.api";
import { ProductGrid } from "./ProductGrid";

interface ProductResultsProps {
  query: ListingQuery;
}

const SearchEmptyIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.3-4.3M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="m9 9 3 3m0-3-3 3" />
  </svg>
);

function NoResults({ query }: { query: ListingQuery }) {
  const params = toListingParams(query);

  if (query.search) {
    return (
      <EmptyState
        icon={SearchEmptyIcon}
        title={`No products found for “${query.search}”`}
        description="Try a different search term or clear the search to browse all products."
        action={
          <Link href={buildListingHref({ search: "", page: 1 }, params)} className="btn-primary">
            Clear Search
          </Link>
        }
      />
    );
  }

  if (query.category) {
    return (
      <EmptyState
        icon={SearchEmptyIcon}
        title="No products found in this category"
        description="This category has no products right now. Try browsing the full catalog instead."
        action={
          <Link href={buildListingHref({ category: "", page: 1 }, params)} className="btn-primary">
            View All Products
          </Link>
        }
      />
    );
  }

  return (
    <EmptyState
      icon={SearchEmptyIcon}
      title="No products available"
      description="The catalog is empty at the moment. Please check back later."
    />
  );
}

/**
 * Server Component that performs the listing request for the current URL
 * state. It always runs inside a keyed Suspense boundary, so every search /
 * filter / pagination change shows the grid skeleton while data streams in.
 */
export async function ProductResults({ query }: ProductResultsProps) {
  let response;
  try {
    response = await getProducts({
      page: query.page,
      limit: query.limit,
      search: query.search || undefined,
      category: query.category || undefined,
      sortBy: query.sort.sortBy,
      order: query.sort.order,
    });
  } catch (error) {
    const message =
      error instanceof ApiError
        ? error.message
        : "Something went wrong while loading products. Please try again.";
    return (
      <ErrorState
        title="Failed to load products"
        message={message}
        action={<RetryButton>Try Again</RetryButton>}
      />
    );
  }

  const totalPages = Math.ceil(response.total / query.limit);

  if (response.total > 0 && query.page > totalPages) {
    redirect(buildListingHref({ page: totalPages }, toListingParams(query)));
  }

  if (response.products.length === 0) {
    return <NoResults query={query} />;
  }

  const rangeStart = response.skip + 1;
  const rangeEnd = response.skip + response.products.length;

  return (
    <div className="animate-fade-in space-y-8">
      <div className="flex items-center justify-between border-b border-gray-200/70 pb-4">
        <p className="text-sm text-gray-500" aria-live="polite">
          Showing{" "}
          <span className="font-semibold text-gray-900">
            {rangeStart}–{rangeEnd}
          </span>{" "}
          of <span className="font-semibold text-gray-900">{response.total}</span>{" "}
          products
          {query.search && (
            <>
              {" "}for{" "}
              <span className="font-semibold text-gray-900">“{query.search}”</span>
            </>
          )}
        </p>
      </div>

      <ProductGrid
        products={response.products}
        priorityCount={query.page === 1 ? 4 : 0}
      />

      <Pagination
        currentPage={query.page}
        totalPages={totalPages}
        buildHref={(page) => buildListingHref({ page }, toListingParams(query))}
      />
    </div>
  );
}
