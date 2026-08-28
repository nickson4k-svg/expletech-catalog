'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { useProduct } from '@/lib/hooks/use-product';
import { ProductDetail } from '@/components/product/product-detail';
import { ProductDetailSkeleton } from '@/components/product/product-skeleton';

interface ProductPageViewProps {
  id: string;
}

interface ProductErrorProps {
  error: NonNullable<ReturnType<typeof useProduct>['error']>;
  onRetry: () => void;
}

function ProductError({ error, onRetry }: ProductErrorProps) {
  const router = useRouter();

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center">
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Назад до списку
      </button>

      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50/50 p-10 dark:border-rose-900/40 dark:bg-rose-950/20"
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/40">
          <span
            className="text-2xl font-black text-rose-600 dark:text-rose-400"
            aria-hidden="true"
          >
            {error.status ?? '!'}
          </span>
        </div>

        <h1 className="mb-2 text-xl font-bold text-zinc-900 dark:text-zinc-100">
          {error.is502
            ? 'Сервер тимчасово недоступний'
            : error.is404
              ? 'Товар не знайдено'
              : 'Не вдалося завантажити товар'}
        </h1>

        <p className="mx-auto mb-6 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
          {error.message}
        </p>

        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <RefreshCw size={15} aria-hidden="true" />
          Спробувати знову
        </button>
      </div>
    </div>
  );
}

export function ProductPageView({ id }: ProductPageViewProps) {
  const { product, isLoading, error, retry } = useProduct(id);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (error) {
    return <ProductError error={error} onRetry={retry} />;
  }

  if (!product) return null;

  return <ProductDetail product={product} />;
}
