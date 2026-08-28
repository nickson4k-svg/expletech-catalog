'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/lib/types/product';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product, trigger: HTMLElement) => void;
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

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const categoryLabel = CATEGORY_LABELS[product.category] || product.category;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900 focus-within:ring-2 focus-within:ring-indigo-500">
      {/* Product Image & Badges */}
      <div className="relative aspect-square w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
        <Image
          src={product.image}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Tags */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 z-10">
          {product.tags.map((tag) => (
            <span
              key={tag}
              className={`rounded-md px-2 py-0.5 text-xs font-medium uppercase tracking-wider ${
                TAG_STYLES[tag] || 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200'
              }`}
            >
              {tag}
            </span>
          ))}
          {product.isOutOfStock && (
            <span className="rounded-md bg-zinc-900/80 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-xs dark:bg-zinc-100/90 dark:text-zinc-900">
              Немає в наявності
            </span>
          )}
        </div>

        {/* Quick View Trigger Button */}
        {onQuickView && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView(product, e.currentTarget);
            }}
            className="absolute bottom-2.5 right-2.5 z-10 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-semibold text-zinc-900 shadow-md backdrop-blur-xs transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
            aria-label={`Швидкий перегляд товару ${product.title}`}
          >
            Швидкий перегляд
          </button>
        )}
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-medium tracking-wide uppercase">{categoryLabel}</span>
          <span
            className={`flex items-center gap-1 font-medium ${
              product.rating.hasRating ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-400 dark:text-zinc-500'
            }`}
          >
            ★ {product.rating.formatted}
          </span>
        </div>

        <h3 className="mt-2 text-base font-semibold text-zinc-900 transition-colors group-hover:text-indigo-600 dark:text-zinc-100 dark:group-hover:text-indigo-400 line-clamp-2">
          <Link
            href={`/products/${product.id}`}
            className="focus:outline-none after:absolute after:inset-0 after:z-0"
          >
            {product.title}
          </Link>
        </h3>

        <div className="mt-auto pt-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 block">Ціна</span>
            <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {product.formattedPrice}
            </span>
          </div>

          <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:underline">
            Детальніше →
          </span>
        </div>
      </div>
    </article>
  );
}
