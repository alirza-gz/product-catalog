"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { RetryButton } from "@/components/common/RetryButton";

export default function RouteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <ErrorState
        title="Something went wrong"
        message="An unexpected error occurred while rendering this page. Please try again."
        action={<RetryButton onRetry={reset}>Try Again</RetryButton>}
      />
    </div>
  );
}
