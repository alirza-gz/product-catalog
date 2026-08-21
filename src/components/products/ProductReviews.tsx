import { StarRating } from "@/components/common/StarRating";
import { formatDate } from "@/lib/utils";
import type { Review } from "@/services/products/products.types";

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getReviewKeys(reviews: Review[]): string[] {
  const seen = new Map<string, number>();
  return reviews.map((review) => {
    const base = `${review.reviewerEmail}|${review.date}|${review.rating}|${review.comment}`;
    const occurrence = seen.get(base) ?? 0;
    seen.set(base, occurrence + 1);
    return occurrence === 0 ? base : `${base}#${occurrence}`;
  });
}

export function ProductReviews({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-10 text-center">
        <p className="text-sm text-gray-500">
          No reviews yet for this product.
        </p>
      </div>
    );
  }

  const reviewKeys = getReviewKeys(reviews);

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {reviews.map((review, index) => (
        <li
          key={reviewKeys[index]}
          className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-card transition duration-200 hover:shadow-card-hover"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 to-indigo-200 text-sm font-semibold text-indigo-700"
            >
              {getInitials(review.reviewerName)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-900">
                {review.reviewerName}
              </p>
              <p className="text-xs text-gray-400">
                <time dateTime={review.date}>{formatDate(review.date)}</time>
              </p>
            </div>
            <span className="ml-auto">
              <StarRating rating={review.rating} />
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            {review.comment}
          </p>
        </li>
      ))}
    </ul>
  );
}
