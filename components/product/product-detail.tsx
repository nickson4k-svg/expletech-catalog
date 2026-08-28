'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Star, StarOff, Package, PackageX } from 'lucide-react';
import { Product } from '@/lib/types/product';
import { ThemeToggle } from '@/components/theme-toggle';

interface ProductDetailProps {
  product: Product;
}

const CATEGORY_LABELS: Record<string, string> = {
  audio: 'Аудіо',
  wearables: 'Носимі пристрої',
  cameras: 'Камери',
  laptops: 'Ноутбуки',
  peripherals: 'Периферія',
};

const TAG_STYLES: Record<string, string> = {
  sale: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
  new: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
  restock: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300',
};

function RatingDisplay({ rating }: { rating: Product['rating'] }) {
  if (!rating.hasRating) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm text-zinc-400 dark:text-zinc-500">
        <StarOff size={15} aria-hidden="true" />
        Оцінок ще немає
      </span>
    );
  }

  const filled = Math.round(rating.value);
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-amber-600 dark:text-amber-400">
      <span aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={15}
            className={`inline ${i < filled ? 'fill-amber-500' : 'fill-zinc-200 dark:fill-zinc-700'}`}
          />
        ))}
      </span>
      <span className="font-semibold">{rating.formatted}</span>
      <span className="text-zinc-400 dark:text-zinc-500">/ 5</span>
    </span>
  );
}

export function ProductDetail({ product }: ProductDetailProps) {
  const router = useRouter();

  const categoryLabel = CATEGORY_LABELS[product.category] ?? product.category;
  const addedDate = product.createdDate.toLocaleDateString('uk-UA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Header with Back button and Theme Switcher */}
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Назад до списку
        </button>

        <ThemeToggle />
      </div>

      <article className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* ─── Image ─── */}
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-800">
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
            priority
          />
          {/* Tags overlay */}
          {product.tags.length > 0 && (
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className={`rounded-md px-2 py-0.5 text-xs font-semibold uppercase tracking-wider ${
                    TAG_STYLES[tag] ?? 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                  }`}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* ─── Details ─── */}
        <div className="flex flex-col gap-5">
          {/* Category breadcrumb */}
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-500 dark:text-indigo-400">
            {categoryLabel}
          </span>

          {/* Title */}
          <h1 className="text-2xl font-extrabold leading-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
            {product.title}
          </h1>

          {/* Rating */}
          <RatingDisplay rating={product.rating} />

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-black text-zinc-900 dark:text-zinc-100">
              {product.formattedPrice}
            </span>
            <span className="text-sm text-zinc-400 dark:text-zinc-500">{product.currency}</span>
          </div>

          {/* Stock status */}
          <div
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              product.isOutOfStock
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'
                : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
            }`}
          >
            {product.isOutOfStock ? (
              <>
                <PackageX size={16} aria-hidden="true" />
                Немає в наявності
              </>
            ) : (
              <>
                <Package size={16} aria-hidden="true" />
                В наявності: {product.stock} шт.
              </>
            )}
          </div>

          {/* Divider */}
          <hr className="border-zinc-200 dark:border-zinc-800" />

          {/* Description */}
          <div>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Опис
            </h2>
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {product.description}
            </p>
          </div>

          {/* Meta */}
          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">ID</dt>
              <dd className="font-mono text-zinc-600 dark:text-zinc-400">{product.id}</dd>
            </div>
            <div>
              <dt className="font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">Додано</dt>
              <dd className="text-zinc-600 dark:text-zinc-400">{addedDate}</dd>
            </div>
          </dl>
        </div>
      </article>
    </div>
  );
}
