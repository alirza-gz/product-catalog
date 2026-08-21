import Link from "next/link";
import { NavLinks } from "./NavLinks";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/70 bg-white/75 backdrop-blur-md supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="ProductHub home"
          className="group flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-sm transition-transform duration-200 group-hover:scale-105"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 8-9-5-9 5v8l9 5 9-5V8Z"
              />
              <path strokeLinecap="round" strokeLinejoin="round" d="m3 8 9 5 9-5M12 13v9" />
            </svg>
          </span>
          <span className="text-lg font-bold tracking-tight text-gray-900">
            Product<span className="text-indigo-600">Hub</span>
          </span>
        </Link>
        <NavLinks />
      </div>
    </header>
  );
}
