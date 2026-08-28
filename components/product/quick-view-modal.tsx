'use client';

import { useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { X } from 'lucide-react';
import { Product } from '@/lib/types/product';

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  /** Ref to the element that triggered open — focus returns here on close */
  triggerRef: React.RefObject<HTMLElement | null>;
}

const FOCUSABLE_SELECTORS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const CATEGORY_LABELS: Record<string, string> = {
  audio: 'Аудіо',
  wearables: 'Носимі пристрої',
  cameras: 'Камери',
  laptops: 'Ноутбуки',
  peripherals: 'Периферія',
};

export function QuickViewModal({ product, isOpen, onClose, triggerRef }: QuickViewModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Focus trap + Escape handler — only DOM work, no setState → lint-safe
  useEffect(() => {
    if (!isOpen || !modalRef.current) return;

    const modal = modalRef.current;
    // Capture at effect start — the ref may change before cleanup runs
    const triggerEl = triggerRef.current;

    // Move focus into modal on open
    const firstFocusable = modal.querySelector<HTMLElement>(FOCUSABLE_SELECTORS);
    firstFocusable?.focus();

    // Scroll lock
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;

      const focusable = Array.from(modal.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS));
      if (focusable.length === 0) { e.preventDefault(); return; }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      // Return focus to trigger element on close
      triggerEl?.focus();
    };
  }, [isOpen, onClose, triggerRef]);

  // Stable close handler — passed as prop, already memoised by parent
  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose]
  );

  if (!isOpen || !product) return null;

  // Portal — renders outside the card stacking context so z-index always works
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center p-0 sm:p-4"
      role="presentation"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="
          relative flex max-h-[92dvh] w-full flex-col overflow-hidden
          rounded-t-2xl bg-white shadow-2xl
          sm:max-w-2xl sm:rounded-2xl
          dark:bg-zinc-900
          animate-in fade-in slide-in-from-bottom-4 duration-300
        "
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 transition hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          aria-label="Закрити швидкий перегляд"
        >
          <X size={16} aria-hidden="true" />
        </button>

        <div className="flex flex-col gap-0 overflow-y-auto sm:flex-row">
          {/* Image */}
          <div className="relative aspect-square w-full shrink-0 bg-zinc-100 sm:w-72 dark:bg-zinc-800">
            <Image
              src={product.image}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 100vw, 288px"
              className="object-cover"
              priority
            />
          </div>

          {/* Details */}
          <div className="flex flex-col gap-4 p-6">
            {/* Category + Rating */}
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-medium uppercase tracking-wide">
                {CATEGORY_LABELS[product.category] ?? product.category}
              </span>
              <span
                className={`font-semibold ${
                  product.rating.hasRating
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-zinc-400 dark:text-zinc-500'
                }`}
              >
                ★ {product.rating.formatted}
              </span>
            </div>

            {/* Title */}
            <h2
              id="quick-view-title"
              className="text-xl font-bold leading-snug text-zinc-900 dark:text-zinc-100"
            >
              {product.title}
            </h2>

            {/* Price + Stock */}
            <div className="flex items-center gap-3">
              <span className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                {product.formattedPrice}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  product.isOutOfStock
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                }`}
              >
                {product.isOutOfStock ? 'Немає в наявності' : `В наявності: ${product.stock} шт.`}
              </span>
            </div>

            {/* Tags */}
            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium uppercase tracking-wide text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Description */}
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 line-clamp-4">
              {product.description}
            </p>

            {/* CTA */}
            <div className="mt-auto pt-2">
              <Link
                href={`/products/${product.id}`}
                onClick={onClose}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                Відкрити повну сторінку →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
