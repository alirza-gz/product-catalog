"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { ChevronRight, ChevronLeft } from "@/components/common/Icons";

interface ProductGalleryProps {
  title: string;
  images: string[];
}

export function ProductGallery({ title, images }: ProductGalleryProps) {
  const [selection, setSelection] = useState({ images, index: 0 });
  const selectedIndex =
    selection.images === images
      ? Math.min(selection.index, images.length - 1)
      : 0;

  const hasMultiple = images.length > 1;

  const goTo = useCallback(
    (index: number) => {
      const next = (index + images.length) % images.length;
      setSelection({ images, index: next });
    },
    [images],
  );

  useEffect(() => {
    if (!hasMultiple) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goTo(selectedIndex + 1);
      if (e.key === "ArrowLeft") goTo(selectedIndex - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goTo, hasMultiple, selectedIndex]);

  return (
    <div className="lg:sticky lg:top-24">
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={`${title} images`}
        className="group/gallery relative aspect-square overflow-hidden rounded-3xl border border-gray-200/80 bg-gradient-to-b from-white to-gray-50 shadow-card ring-1 ring-black/[0.02]"
      >
        <Image
          key={selectedIndex}
          src={images[selectedIndex]}
          alt={`${title} – image ${selectedIndex + 1} of ${images.length}`}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="animate-fade-in object-contain p-8 transition-transform duration-500 ease-out group-hover/gallery:scale-[1.04] sm:p-10"
        />

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={() => goTo(selectedIndex - 1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-700 opacity-0 shadow-md ring-1 ring-black/5 backdrop-blur transition-all duration-200 hover:bg-white hover:text-gray-900 group-hover/gallery:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(selectedIndex + 1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-700 opacity-0 shadow-md ring-1 ring-black/5 backdrop-blur transition-all duration-200 hover:bg-white hover:text-gray-900 group-hover/gallery:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <ChevronRight className="size-5" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium tabular-nums text-white backdrop-blur">
              {selectedIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {hasMultiple && (
        <ul
          className="mt-4 flex gap-3 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible"
          aria-label="Product images"
        >
          {images.map((image, index) => (
            <li key={`${image}-${index}`} className="shrink-0">
              <button
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Show image ${index + 1} of ${images.length}`}
                aria-current={index === selectedIndex}
                className={cn(
                  "relative size-16 overflow-hidden rounded-xl border bg-white transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 sm:size-20",
                  index === selectedIndex
                    ? "border-indigo-600 shadow-md ring-2 ring-indigo-100"
                    : "border-gray-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm",
                )}
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-contain p-1.5"
                />
                {index === selectedIndex && (
                  <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-indigo-600/20" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}