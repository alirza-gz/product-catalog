import Image from "next/image";
import Link from "next/link";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { cn, formatPrice, getDiscountedPrice } from "@/lib/utils";
import type { Product } from "@/services/products/products.types";

const AVAILABILITY_STYLES: Record<string, string> = {
  "In Stock": "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
  "Low Stock": "bg-amber-50 text-amber-700 ring-amber-600/10",
  "Out of Stock": "bg-rose-50 text-rose-700 ring-rose-600/10",
};

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

/**
 * No "use client" needed: the only interactive
 * part, the favorite toggle, is an isolated client island.
 */
export function ProductCard({ product, priority = false }: ProductCardProps) {
  const hasDiscount = product.discountPercentage > 0;
  const finalPrice = hasDiscount
    ? getDiscountedPrice(product.price, product.discountPercentage)
    : product.price;
  const availabilityClass =
    AVAILABILITY_STYLES[product.availabilityStatus] ??
    "bg-gray-100 text-gray-700 ring-gray-600/10";
  const productHref = `/products/${product.id}`;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-card transition duration-200 hover:-translate-y-1 hover:border-gray-300 hover:shadow-card-hover">
      <div className="relative aspect-square overflow-hidden bg-gray-50">
        <Link
          href={productHref}
          aria-label={`View details for ${product.title}`}
          className="absolute inset-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
        >
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            priority={priority}
            className="object-contain p-5 transition-transform duration-300 ease-out group-hover:scale-[1.07]"
          />
        </Link>
        {hasDiscount && (
          <span
            aria-label={`${Math.round(product.discountPercentage)} percent discount`}
            className="absolute left-3 top-3 z-20 rounded-full bg-rose-500 px-2 py-1 text-xs font-semibold text-white shadow-sm"
          >
            −{Math.round(product.discountPercentage)}%
          </span>
        )}
        <FavoriteButton
          productId={product.id}
          className="absolute right-3 top-3 z-20"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-semibold uppercase tracking-wide text-indigo-600">
            {product.category.replace(/-/g, " ")}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-gray-500">
            <svg viewBox="0 0 20 20" aria-hidden="true" className="size-3.5 fill-amber-400">
              <path d="M10 1.5 12.6 6.8l5.9.9-4.2 4.1 1 5.8L10 14.9l-5.3 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5Z" />
            </svg>
            {product.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="leading-snug">
          <Link
            href={productHref}
            className="line-clamp-2 rounded font-semibold text-gray-900 transition group-hover:text-indigo-600 focus-visible:outline-none"
          >
            {product.title}
          </Link>
        </h3>

        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-lg font-bold tracking-tight text-gray-900">
            {formatPrice(finalPrice)}
          </span>
          {hasDiscount && (
            <span className="text-sm text-gray-400 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between pt-3">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
              availabilityClass,
            )}
          >
            {product.availabilityStatus === "Low Stock"
              ? `Low Stock · ${product.stock} left`
              : product.availabilityStatus}
          </span>
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1 text-sm font-medium text-gray-400 transition-colors group-hover:text-indigo-600"
          >
            Details
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="size-4 transition-transform duration-200 group-hover:translate-x-0.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="m8 5 5 5-5 5" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  );
}
