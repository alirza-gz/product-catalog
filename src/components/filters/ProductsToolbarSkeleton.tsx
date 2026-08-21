export function ProductsToolbarSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading filters"
      className="surface-card p-3 sm:p-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="skeleton h-11 flex-1 rounded-xl" />
        <div className="grid grid-cols-2 gap-3 lg:flex-none">
          <div className="skeleton h-11 rounded-xl lg:w-52" />
          <div className="skeleton h-11 rounded-xl lg:w-52" />
        </div>
      </div>
    </div>
  );
}
