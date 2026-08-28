'use client';

import { useState } from 'react';
import { useProducts } from '@/lib/hooks/use-products';
import { ProductFilters, Product } from '@/lib/types/product';
import { ProductCard } from '@/components/product/product-card';
import { ProductGridSkeleton } from '@/components/product/product-skeleton';
import { CatalogError } from '@/components/catalog/catalog-error';

export function CatalogView() {
  const [filters] = useState<ProductFilters>({
    page: 1,
    pageSize: 12,
  });

  const { data, isLoading, error, retry } = useProducts(filters);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Catalog Top Section */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
            Каталог товарів
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {isLoading
              ? 'Оновлення списку товарів...'
              : data
                ? `Знайдено ${data.total} товарів`
                : 'Каталог техніки'}
          </p>
        </div>
      </div>

      {/* Error state */}
      {error && !isLoading && <CatalogError error={error} onRetry={retry} />}

      {/* Loading Skeleton State */}
      {isLoading && <ProductGridSkeleton count={filters.pageSize || 12} />}

      {/* Products Grid */}
      {!isLoading && !error && data && data.items.length > 0 && (
        <section aria-label="Список товарів">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.items.map((product: Product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {!isLoading && !error && data && data.items.length === 0 && (
        <div className="my-12 text-center">
          <p className="text-base text-zinc-500 dark:text-zinc-400">
            За вказаними критеріями товарів не знайдено.
          </p>
        </div>
      )}
    </main>
  );
}
