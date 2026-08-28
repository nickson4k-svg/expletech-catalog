'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CatalogPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function CatalogPagination({ page, totalPages, onPageChange }: CatalogPaginationProps) {
  if (totalPages <= 1) return null;

  // Build page window: always show first, last, current ±1
  const pages = buildPageWindow(page, totalPages);

  return (
    <nav
      aria-label="Пагінація каталогу"
      className="mt-10 flex items-center justify-center gap-1"
    >
      {/* Prev */}
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
        aria-label="Попередня сторінка"
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </button>

      {/* Page numbers */}
      {pages.map((item, idx) =>
        item === '…' ? (
          <span
            key={`ellipsis-${idx}`}
            className="flex h-9 w-9 items-center justify-center text-sm text-zinc-400 dark:text-zinc-500"
            aria-hidden="true"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item as number)}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Сторінка ${item}`}
            className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition
              ${
                item === page
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
              }`}
          >
            {item}
          </button>
        )
      )}

      {/* Next */}
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
        aria-label="Наступна сторінка"
      >
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}

/** Returns page numbers + '…' ellipsis items for the window around current page */
function buildPageWindow(current: number, total: number): (number | '…')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const result: (number | '…')[] = [];
  const addPage = (n: number) => {
    if (!result.includes(n)) result.push(n);
  };

  addPage(1);
  if (current > 3) result.push('…');
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
    addPage(i);
  }
  if (current < total - 2) result.push('…');
  addPage(total);

  return result;
}
