"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useFavoritesStore } from "@/store/favorites";

const GridIcon = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    aria-hidden="true"
    className="size-[18px]"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4 5h6v6H4V5Zm10 0h6v6h-6V5ZM4 15h6v4H4v-4Zm10 0h6v4h-6v-4Z"
    />
  </svg>
);

const HeartIcon = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    aria-hidden="true"
    className="size-[18px]"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M21 8.7c0 6-6.9 10-9 11-2.1-1-9-5-9-11a4.6 4.6 0 0 1 9-1.5 4.6 4.6 0 0 1 9 1.5Z"
    />
  </svg>
);

const LINKS: ReadonlyArray<{ href: string; label: string; icon: ReactNode }> = [
  { href: "/products", label: "Products", icon: GridIcon },
  { href: "/favorites", label: "Favorites", icon: HeartIcon },
];

export function NavLinks() {
  const pathname = usePathname();
  const favoritesCount = useFavoritesStore((state) => state.ids.length);
  const hydrated = useFavoritesStore((state) => state.hydrated);

  return (
    <nav aria-label="Main">
      <ul className="flex items-center gap-1 sm:gap-1.5">
        {LINKS.map((link) => {
          const active =
            link.href === "/products"
              ? pathname === "/products" || pathname.startsWith("/products/")
              : pathname === "/favorites";
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-label={link.label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 relative",
                  active
                    ? cn(
                        "shadow-[inset_0_0_0_1px]",
                        link.href === "/favorites"
                          ? "bg-rose-50 text-rose-500 shadow-rose-100"
                          : "bg-indigo-50 text-indigo-700 shadow-indigo-100",
                      )
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                )}
              >
                {link.icon}
                <span className="hidden sm:inline">{link.label}</span>
                {link.href === "/favorites" &&
                  hydrated &&
                  favoritesCount > 0 && (
                    <span
                      aria-label={`${favoritesCount} favorite products`}
                      className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-500 p-1 text-center text-[11px] font-semibold leading-none text-white absolute -top-1 -right-2"
                    >
                      {favoritesCount}
                    </span>
                  )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
