'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { X, ArrowRight, Check, AlertCircle } from 'lucide-react';
import { Product } from '@/lib/types/product';

interface ProductCompareModalProps {
  products: Product[];
  isOpen: boolean;
  onClose: () => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  audio: 'Аудіо',
  wearables: 'Носимі пристрої',
  cameras: 'Камери',
  laptops: 'Ноутбуки',
  peripherals: 'Периферія',
};

export function ProductCompareModal({
  products,
  isOpen,
  onClose,
  onRemove,
  onClear,
}: ProductCompareModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen || products.length === 0) return null;

  const [p1, p2] = products;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-modal-title"
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-zinc-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <h2
              id="compare-modal-title"
              className="text-lg font-bold text-zinc-900 dark:text-zinc-100"
            >
              Порівняння товарів ({products.length}/2)
            </h2>
            <button
              type="button"
              onClick={onClear}
              className="text-xs text-zinc-400 hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400"
            >
              Очистити все
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 transition hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            aria-label="Закрити порівняння"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content table */}
        <div className="overflow-y-auto p-6">
          <div className="grid grid-cols-2 gap-6 divide-x divide-zinc-200 dark:divide-zinc-800">
            {/* Product 1 */}
            {p1 && (
              <div className="flex flex-col gap-4 pr-3">
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
                  <Image
                    src={p1.image}
                    alt={p1.title}
                    fill
                    sizes="380px"
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => onRemove(p1.id)}
                    className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white hover:bg-rose-600"
                    title="Видалити з порівняння"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                    {CATEGORY_LABELS[p1.category] ?? p1.category}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {p1.title}
                  </h3>
                </div>

                {/* Specs */}
                <div className="flex flex-col gap-2 rounded-xl bg-zinc-50 p-4 text-xs dark:bg-zinc-800/50">
                  <div className="flex justify-between border-b border-zinc-200/60 pb-2 dark:border-zinc-700/60">
                    <span className="text-zinc-500">Ціна:</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                      {p1.formattedPrice}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-200/60 pb-2 dark:border-zinc-700/60">
                    <span className="text-zinc-500">Рейтинг:</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      ★ {p1.rating.formatted}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-200/60 pb-2 dark:border-zinc-700/60">
                    <span className="text-zinc-500">Наявність:</span>
                    <span
                      className={`font-semibold ${
                        p1.isOutOfStock ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {p1.isOutOfStock ? 'Немає' : `${p1.stock} шт.`}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-200/60 pb-2 dark:border-zinc-700/60">
                    <span className="text-zinc-500">Теги:</span>
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
                      {p1.tags.join(', ') || '—'}
                    </span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-zinc-600 line-clamp-4 dark:text-zinc-400">
                  {p1.description}
                </p>

                <Link
                  href={`/products/${p1.id}`}
                  onClick={onClose}
                  className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  Переглянути товар <ArrowRight size={13} />
                </Link>
              </div>
            )}

            {/* Product 2 or Placeholder */}
            {p2 ? (
              <div className="flex flex-col gap-4 pl-6">
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
                  <Image
                    src={p2.image}
                    alt={p2.title}
                    fill
                    sizes="380px"
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => onRemove(p2.id)}
                    className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white hover:bg-rose-600"
                    title="Видалити з порівняння"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-500">
                    {CATEGORY_LABELS[p2.category] ?? p2.category}
                  </span>
                  <h3 className="mt-1 text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {p2.title}
                  </h3>
                </div>

                {/* Specs */}
                <div className="flex flex-col gap-2 rounded-xl bg-zinc-50 p-4 text-xs dark:bg-zinc-800/50">
                  <div className="flex justify-between border-b border-zinc-200/60 pb-2 dark:border-zinc-700/60">
                    <span className="text-zinc-500">Ціна:</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                      {p2.formattedPrice}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-200/60 pb-2 dark:border-zinc-700/60">
                    <span className="text-zinc-500">Рейтинг:</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      ★ {p2.rating.formatted}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-200/60 pb-2 dark:border-zinc-700/60">
                    <span className="text-zinc-500">Наявність:</span>
                    <span
                      className={`font-semibold ${
                        p2.isOutOfStock ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {p2.isOutOfStock ? 'Немає' : `${p2.stock} шт.`}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-200/60 pb-2 dark:border-zinc-700/60">
                    <span className="text-zinc-500">Теги:</span>
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
                      {p2.tags.join(', ') || '—'}
                    </span>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-zinc-600 line-clamp-4 dark:text-zinc-400">
                  {p2.description}
                </p>

                <Link
                  href={`/products/${p2.id}`}
                  onClick={onClose}
                  className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  Переглянути товар <ArrowRight size={13} />
                </Link>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-zinc-200 p-8 text-center dark:border-zinc-800">
                <AlertCircle size={28} className="text-zinc-400" />
                <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  Виберіть другий товар у каталозі, натиснувши «Порівняти» на картці
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function ProductCompareBar({
  count,
  onOpenCompare,
  onClear,
}: {
  count: number;
  onOpenCompare: () => void;
  onClear: () => void;
}) {
  if (count === 0) return null;

  return (
    <div className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full border border-zinc-200 bg-white/95 px-5 py-2.5 shadow-xl backdrop-blur-md dark:border-zinc-700 dark:bg-zinc-900/95">
      <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200">
        <Check size={14} className="text-indigo-600 dark:text-indigo-400" />
        Вибрано для порівняння: <strong className="font-bold">{count}/2</strong>
      </span>
      <button
        type="button"
        onClick={onOpenCompare}
        className="rounded-full bg-indigo-600 px-4 py-1 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
      >
        Порівняти
      </button>
      <button
        type="button"
        onClick={onClear}
        className="text-xs text-zinc-400 hover:text-rose-500 dark:text-zinc-500"
        title="Очистити список порівняння"
      >
        <X size={14} />
      </button>
    </div>
  );
}
