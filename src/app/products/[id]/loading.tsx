import { ProductDetailsSkeleton } from "@/components/products/ProductDetailsSkeleton";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <ProductDetailsSkeleton />
    </div>
  );
}
