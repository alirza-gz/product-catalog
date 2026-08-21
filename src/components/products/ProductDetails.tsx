import Link from "next/link";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { StarRating } from "@/components/common/StarRating";
import { ProductGallery } from "./ProductGallery";
import { ProductReviews } from "./ProductReviews";
import { cn, formatPrice, getDiscountedPrice } from "@/lib/utils";
import type { Product } from "@/services/products/products.types";

const AVAILABILITY_DOT: Record<string, string> = {
  "In Stock": "bg-emerald-500",
  "Low Stock": "bg-amber-500",
  "Out of Stock": "bg-rose-500",
};

function SpecItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </dt>
      <dd className="text-sm font-medium text-gray-900">{children}</dd>
    </div>
  );
}

export function ProductDetails({ product }: { product: Product }) {
  const hasDiscount = product.discountPercentage > 0;
  const finalPrice = hasDiscount
    ? getDiscountedPrice(product.price, product.discountPercentage)
    : product.price;
  const galleryImages =
    product.images.length > 0 ? product.images : [product.thumbnail];
  const availabilityDot =
    AVAILABILITY_DOT[product.availabilityStatus] ?? "bg-gray-400";
  const { width, height, depth } = product.dimensions;

  return (
    <div className="space-y-12 lg:space-y-16">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-gray-500">
          <li>
            <Link href="/products" className="rounded transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
              Products
            </Link>
          </li>
          <li aria-hidden="true" className="text-gray-300">/</li>
          <li>
            <Link
              href={`/products?category=${encodeURIComponent(product.category)}`}
              className="rounded capitalize transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {product.category.replace(/-/g, " ")}
            </Link>
          </li>
          <li aria-hidden="true" className="text-gray-300">/</li>
          <li aria-current="page" className="max-w-56 truncate font-medium text-gray-900 sm:max-w-md">
            {product.title}
          </li>
        </ol>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery title={product.title} images={galleryImages} />

        <section aria-label="Product information" className="space-y-6">
          <div className="space-y-3">
            <Link
              href={`/products?category=${encodeURIComponent(product.category)}`}
              className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700 transition hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {product.category.replace(/-/g, " ")}
            </Link>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              {product.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
              <StarRating rating={product.rating} />
              <span className="font-semibold text-gray-900">
                {product.rating.toFixed(1)}
              </span>
              <span aria-hidden="true" className="text-gray-300">·</span>
              <a href="#reviews-heading" className="rounded transition hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                {product.reviews.length} reviews
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <p className="text-3xl font-bold tracking-tight text-gray-900">
              {formatPrice(finalPrice)}
            </p>
            {hasDiscount && (
              <>
                <p className="text-lg text-gray-400 line-through">
                  {formatPrice(product.price)}
                </p>
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                  Save {Math.round(product.discountPercentage)}%
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-gray-50 px-3 py-1.5 text-sm font-medium text-gray-700 ring-1 ring-inset ring-gray-200">
              <span aria-hidden="true" className={cn("size-2 rounded-full", availabilityDot)} />
              {product.availabilityStatus}
            </span>
            <FavoriteButton productId={product.id} variant="detail" />
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
              Description
            </h2>
            <p className="text-sm leading-relaxed text-gray-600">
              {product.description}
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 rounded-2xl border border-gray-200/80 bg-white p-5 shadow-card sm:grid-cols-2">
            <SpecItem label="Availability">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className={cn("size-2 rounded-full", availabilityDot)} />
                {product.availabilityStatus} ({product.stock} in stock)
              </span>
            </SpecItem>
            <SpecItem label="Brand">{product.brand ?? "—"}</SpecItem>
            <SpecItem label="SKU">{product.sku}</SpecItem>
            <SpecItem label="Weight">{`${product.weight} g`}</SpecItem>
            <SpecItem label="Dimensions">
              {`${width} × ${height} × ${depth}`}
            </SpecItem>
            <SpecItem label="Min. Order Quantity">
              {product.minimumOrderQuantity}
            </SpecItem>
            <SpecItem label="Shipping">{product.shippingInformation}</SpecItem>
            <SpecItem label="Warranty">{product.warrantyInformation}</SpecItem>
            <SpecItem label="Returns">{product.returnPolicy}</SpecItem>
          </dl>

          {product.tags.length > 0 && (
            <ul className="flex flex-wrap items-center gap-2" aria-label="Tags">
              {product.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs text-gray-600"
                >
                  #{tag}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section aria-labelledby="reviews-heading" className="space-y-6 border-t border-gray-200/70 pt-12">
        <h2
          id="reviews-heading"
          className="scroll-mt-24 text-2xl font-bold tracking-tight text-gray-900"
        >
          Customer Reviews{" "}
          <span className="font-normal text-gray-400">
            ({product.reviews.length})
          </span>
        </h2>
        <ProductReviews reviews={product.reviews} />
      </section>
    </div>
  );
}
