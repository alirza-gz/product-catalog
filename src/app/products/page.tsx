import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductsToolbar } from "@/components/filters/ProductsToolbar";
import { ProductsToolbarSkeleton } from "@/components/filters/ProductsToolbarSkeleton";
import { ProductGridSkeleton } from "@/components/products/ProductGridSkeleton";
import { ProductResults } from "@/components/products/ProductResults";
import { parseListingQuery } from "@/lib/product-query";
import { getCategories } from "@/services/products/products.api";
import type { Category } from "@/services/products/products.types";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Browse the full catalog with server-side search, category filtering, sorting and pagination.",
};

/**
 * Loads categories for the filter dropdown. Fetched inside its own Suspense
 * boundary so a slow or failing categories request never blocks the product
 * grid.
 */
async function ToolbarSection() {
  let categories: Category[] = [];
  let failed = false;
  try {
    categories = await getCategories();
  } catch {
    failed = true;
  }
  return <ProductsToolbar categories={categories} categoriesError={failed} />;
}

export default async function ProductsPage({
  searchParams,
}: PageProps<"/products">) {
  const query = parseListingQuery(await searchParams);

  const resultsKey = `${query.page}|${query.search}|${query.category}|${query.sort.slug}`;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          Discover Products
        </h1>
      </header>

      <Suspense fallback={<ProductsToolbarSkeleton />}>
        <ToolbarSection />
      </Suspense>

      <div className="mt-8">
        <Suspense key={resultsKey} fallback={<ProductGridSkeleton />}>
          <ProductResults query={query} />
        </Suspense>
      </div>
    </div>
  );
}
