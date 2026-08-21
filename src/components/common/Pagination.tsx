import Link from "next/link";
import { cn } from "@/lib/utils";
import { ChevronRight, ChevronLeft } from "@/components/common/Icons";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  buildHref: (page: number) => string;
}

function getPageItems(
  current: number,
  total: number,
): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);

  const items: Array<number | "ellipsis"> = [];
  let previous = 0;
  for (const page of sorted) {
    if (page - previous > 1) items.push("ellipsis");
    items.push(page);
    previous = page;
  }
  return items;
}

const controlClasses =
  "flex size-10 items-center justify-center rounded-xl text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";

export function Pagination({
  currentPage,
  totalPages,
  buildHref,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const items = getPageItems(currentPage, totalPages);
  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-2"
    >
      {isFirstPage ? (
        <span
          aria-disabled="true"
          className={cn(controlClasses, "cursor-not-allowed text-gray-300")}
        >
          <span className="sr-only">Previous page (disabled)</span>
          <ChevronLeft className="size-4" />
        </span>
      ) : (
        <Link
          href={buildHref(currentPage - 1)}
          rel="prev"
          aria-label="Previous page"
          className={cn(
            controlClasses,
            "border border-gray-200 bg-white text-gray-700 shadow-sm hover:bg-gray-50",
          )}
        >
          <ChevronLeft className="size-4"/>
        </Link>
      )}

      <ul className="flex items-center gap-1.5">
        {items.map((item, index) =>
          item === "ellipsis" ? (
            <li
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="px-1 text-sm text-gray-400"
            >
              …
            </li>
          ) : (
            <li key={item}>
              {item === currentPage ? (
                <span
                  aria-current="page"
                  className={cn(
                    controlClasses,
                    "border border-indigo-600 bg-indigo-600 text-white",
                  )}
                >
                  {item}
                </span>
              ) : (
                <Link
                  href={buildHref(item)}
                  aria-label={`Go to page ${item}`}
                  className={cn(
                    controlClasses,
                    "border border-gray-200 bg-white text-gray-700 shadow-sm hover:bg-gray-50",
                  )}
                >
                  {item}
                </Link>
              )}
            </li>
          ),
        )}
      </ul>

      {isLastPage ? (
        <span
          aria-disabled="true"
          className={cn(controlClasses, "cursor-not-allowed text-gray-300")}
        >
          <span className="sr-only">Next page (disabled)</span>
          <ChevronRight className="size-4"/>
        </span>
      ) : (
        <Link
          href={buildHref(currentPage + 1)}
          rel="next"
          aria-label="Next page"
          className={cn(
            controlClasses,
            "border border-gray-200 bg-white text-gray-700 shadow-sm hover:bg-gray-50",
          )}
        >
          <ChevronRight className="size-4"/>
        </Link>
      )}
    </nav>
  );
}
