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

export function ProductDetailSkeleton() {
  return (
    <div
      className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 animate-pulse"
      role="status"
      aria-label="Завантаження товару"
    >
      {/* Back button skeleton */}
      <div className="mb-6 h-5 w-36 rounded bg-zinc-200 dark:bg-zinc-800" />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Image skeleton */}
        <div className="aspect-square w-full rounded-2xl bg-zinc-200 dark:bg-zinc-800" />

        {/* Details skeleton */}
        <div className="flex flex-col gap-5">
          <div className="h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-8 w-4/5 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-5 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-10 w-40 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-10 w-56 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          <hr className="border-zinc-200 dark:border-zinc-800" />
          <div className="space-y-2">
            <div className="h-4 w-16 rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-5/6 rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-4/6 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>
      </div>
    </div>
  );
}
