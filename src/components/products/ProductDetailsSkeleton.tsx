export function ProductDetailsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading product details"
      className="space-y-12"
    >
      <div className="skeleton h-5 w-64 rounded" />
      <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-4">
          <div className="skeleton aspect-square rounded-2xl" />
          <div className="flex gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="skeleton size-16 rounded-xl sm:size-20" />
            ))}
          </div>
        </div>
        <div className="space-y-5">
          <div className="skeleton h-6 w-24 rounded-full" />
          <div className="skeleton h-10 w-3/4 rounded" />
          <div className="skeleton h-5 w-40 rounded" />
          <div className="skeleton h-9 w-36 rounded" />
          <div className="skeleton h-11 w-56 rounded-full" />
          <div className="space-y-2">
            <div className="skeleton h-4 w-full rounded" />
            <div className="skeleton h-4 w-5/6 rounded" />
          </div>
          <div className="grid gap-3 rounded-2xl border border-gray-200/80 p-5 sm:grid-cols-2">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="skeleton h-10 rounded" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
