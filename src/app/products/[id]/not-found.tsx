import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";

export default function ProductNotFound() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <EmptyState
        title="Product not found"
        description="This product doesn’t exist anymore, or the link is incorrect."
        icon={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 8-9-5-9 5v8l9 5 9-5V8Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="m3 8 9 5 9-5M12 13v9" />
          </svg>
        }
        action={
          <Link href="/products" className="btn-primary">
            Browse Products
          </Link>
        }
      />
    </div>
  );
}
