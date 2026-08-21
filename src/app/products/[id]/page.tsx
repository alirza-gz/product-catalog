import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ErrorState } from "@/components/common/ErrorState";
import { RetryButton } from "@/components/common/RetryButton";
import { ProductDetails } from "@/components/products/ProductDetails";
import { ApiError } from "@/services/http";
import { getProductById } from "@/services/products/products.api";
import type { Product } from "@/services/products/products.types";

type ProductPageParams = Promise<{ id: string }>;

/**
 * Request-scoped memoization: generateMetadata and the page itself share one
 * fetch per product instead of duplicating the request.
 */
const loadProduct = cache(async (id: number): Promise<Product> => getProductById(id));

function parseProductId(rawId: string): number | null {
  const id = Number.parseInt(rawId, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({
  params,
}: {
  params: ProductPageParams;
}): Promise<Metadata> {
  const { id } = await params;
  const productId = parseProductId(id);
  if (productId === null) return { title: "Product Not Found" };

  try {
    const product = await loadProduct(productId);
    return {
      title: product.title,
      description: product.description.slice(0, 155),
    };
  } catch {
    return { title: "Product" };
  }
}

export default async function ProductPage({
  params,
}: {
  params: ProductPageParams;
}) {
  const { id } = await params;
  const productId = parseProductId(id);
  if (productId === null) notFound();

  let product: Product;
  try {
    product = await loadProduct(productId);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    const message =
      error instanceof ApiError
        ? error.message
        : "Something went wrong while loading this product. Please try again.";
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState
          title="Failed to load product"
          message={message}
          action={<RetryButton>Try Again</RetryButton>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <ProductDetails product={product} />
    </div>
  );
}
