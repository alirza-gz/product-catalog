export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-card"
    >
      <div className="skeleton aspect-square" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex justify-between">
          <div className="skeleton h-3 w-1/3 rounded" />
          <div className="skeleton h-3 w-8 rounded" />
        </div>
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton mt-1 h-6 w-24 rounded" />
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="skeleton h-6 w-24 rounded-full" />
          <div className="skeleton h-4 w-16 rounded" />
        </div>
      </div>
    </div>
  );
}
