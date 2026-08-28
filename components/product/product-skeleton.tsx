export function ProductCardSkeleton() {
  return (
    <div
      className="group relative flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 animate-pulse"
      aria-hidden="true"
    >
      {/* Image Skeleton */}
      <div className="aspect-square w-full rounded-lg bg-zinc-200 dark:bg-zinc-800" />

      {/* Content Skeleton */}
      <div className="mt-4 flex flex-1 flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          {/* Category Badge Skeleton */}
          <div className="h-4 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
          {/* Rating Skeleton */}
          <div className="h-4 w-12 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>

        {/* Title Skeleton */}
        <div className="mt-1 h-5 w-4/5 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-4 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />

        <div className="mt-auto pt-3 flex items-center justify-between">
          {/* Price Skeleton */}
          <div className="h-6 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
          {/* Action button Skeleton */}
          <div className="h-8 w-20 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      role="status"
      aria-label="Завантаження каталогу товарів"
    >
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={`skeleton-${index}`} />
      ))}
    </div>
  );
}
