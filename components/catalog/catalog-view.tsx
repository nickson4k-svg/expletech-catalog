'use client';

import { Suspense, useCallback, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useProducts } from '@/lib/hooks/use-products';
import { useCatalogUrl } from '@/lib/hooks/use-catalog-url';
import { ProductCard } from '@/components/product/product-card';
import { ProductGridSkeleton } from '@/components/product/product-skeleton';
import { CatalogError } from '@/components/catalog/catalog-error';
import { CatalogFilters } from '@/components/catalog/catalog-filters';
import { CatalogPagination } from '@/components/catalog/catalog-pagination';
import { QuickViewModal } from '@/components/product/quick-view-modal';
import { Product } from '@/lib/types/product';

function CatalogViewInner() {
  const { filters, setFilters, setPage, resetFilters } = useCatalogUrl();
  const { data, isLoading, error, retry } = useProducts(filters);

  // Quick View state — lifted here so the modal renders inside the catalog
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const handleQuickView = useCallback((product: Product, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setQuickViewProduct(product);
  }, []);

  const handleCloseQuickView = useCallback(() => {
    setQuickViewProduct(null);
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* ─── Page header ─── */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
          Каталог товарів
        </h1>
      </div>

      {/* ─── Filters ─── */}
      <div className="mb-6">
        <CatalogFilters
          filters={filters}
          onFilterChange={setFilters}
          onReset={resetFilters}
          totalResults={data?.total}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Error ─── */}
      {error && !isLoading && <CatalogError error={error} onRetry={retry} />}

      {/* ─── Skeleton ─── */}
      {isLoading && <ProductGridSkeleton count={filters.pageSize ?? 12} />}

      {/* ─── Products grid ─── */}
      {!isLoading && !error && data && data.items.length > 0 && (
        <section aria-label="Список товарів">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.items.map((product: Product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={handleQuickView}
              />
            ))}
          </div>
        </section>
      )}

      {/* ─── Empty state ─── */}
      {!isLoading && !error && data && data.items.length === 0 && (
        <div className="my-16 flex flex-col items-center gap-3 text-center">
          <span className="text-4xl" role="img" aria-label="Нічого не знайдено">🔍</span>
          <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
            За вказаними критеріями товарів не знайдено
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-1 text-sm text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Скинути фільтри
          </button>
        </div>
      )}

      {/* ─── Pagination ─── */}
      {!isLoading && !error && data && data.totalPages > 1 && (
        <CatalogPagination
          page={data.page}
          totalPages={data.totalPages}
          onPageChange={setPage}
        />
      )}

      {/* ─── Quick View Modal ─── */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={quickViewProduct !== null}
        onClose={handleCloseQuickView}
        triggerRef={triggerRef}
      />
    </main>
  );
}

// useSearchParams() needs a Suspense boundary in Next.js App Router
function CatalogFallback() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 h-9 w-48 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
      <div className="mb-6 h-16 w-full animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
      <ProductGridSkeleton count={12} />
    </main>
  );
}

// Re-export useSearchParams consumer wrapped in Suspense
function CatalogSearchParamsBridge() {
  // Forces the Suspense boundary to activate during the searchParams read
  useSearchParams();
  return <CatalogViewInner />;
}

export function CatalogView() {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <CatalogSearchParamsBridge />
    </Suspense>
  );
}
