"use client";

import type { ButtonHTMLAttributes } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface RetryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  onRetry?: () => void;
}

export function RetryButton({
  onRetry,
  children = "Try Again",
  className,
  ...buttonProps
}: RetryButtonProps) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => (onRetry ? onRetry() : router.refresh())}
      className={cn(
        "inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 active:scale-[0.98]",
        className,
      )}
      {...buttonProps}
    >
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
        className="size-4"
      >
        <path
          fillRule="evenodd"
          d="M15.312 11.424a5.5 5.5 0 0 1-9.201 2.466l-.002-.002a.75.75 0 0 1 .996-1.118l.002.002a4 4 0 0 0 6.684-1.797.75.75 0 1 1 1.452.362a5.503 5.503 0 0 1-.031.087Zm-11.09-3.9a.75.75 0 0 1 .197.053 5.5 5.5 0 0 1 8.092-2.126l.002.001a.75.75 0 1 1-.783 1.278l-.003-.002a4 4 0 0 0-5.88 1.547.75.75 0 0 1-1.624-.75Zm2.107 5.62a.75.75 0 0 1-1.06 0l-2.25-2.25a.75.75 0 0 1 0-1.06l2.25-2.25a.75.75 0 1 1 1.06 1.06L4.56 10l1.77 1.77a.75.75 0 0 1 0 1.06Zm9.342-8.07a.75.75 0 0 1 1.06 0l2.25 2.25a.75.75 0 0 1 0 1.06l-2.25 2.25a.75.75 0 1 1-1.06-1.06L15.44 10l-1.77-1.77a.75.75 0 0 1 0-1.06Z"
          clipRule="evenodd"
        />
      </svg>
      {children}
    </button>
  );
}
