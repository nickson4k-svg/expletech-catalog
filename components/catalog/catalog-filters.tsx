'use client';

import { useRef, useState } from 'react';
import { useCategories } from '../../lib/hooks/use-categories';
import { CanonicalCategory, ProductFilters, ProductSortOption } from '@/lib/types/product';
import { SlidersHorizontal, X, Search, ChevronDown } from 'lucide-react';

interface CatalogFiltersProps {
  filters: ProductFilters;
  onFilterChange: (patch: Partial<ProductFilters>) => void;
  onReset: () => void;
  totalResults: number | undefined;
  isLoading: boolean;
}

const SORT_OPTIONS: { value: ProductSortOption; label: string }[] = [
  { value: 'newest', label: 'Найновіші' },
  { value: 'price_asc', label: 'Ціна: зростання' },
  { value: 'price_desc', label: 'Ціна: спадання' },
  { value: 'rating_desc', label: 'За рейтингом' },
];

const CATEGORY_LABELS: Record<string, string> = {
  audio: 'Аудіо',
  wearables: 'Носимі пристрої',
  cameras: 'Камери',
  laptops: 'Ноутбуки',
  peripherals: 'Периферія',
};

const DEBOUNCE_MS = 350;

/* ─────────────────────────────────────────────────────────────────────────
   SearchInput — isolated component with its own draft state.

   Sync strategy:
   - key={urlQ} forces a remount when the URL q changes from an external
     source (Back/Forward navigation). At that point the input resets to
     the fresh URL value — no setState-in-effect, no ref-during-render.
   - While the user is actively typing, the debounce hasn't fired yet so
     the URL q hasn't changed → key stays the same → no remount → cursor
     position is preserved.
   - When the debounce fires and URL q finally matches what the user typed,
     the remount receives the same value the user already sees → no visible
     change, no cursor jump.
───────────────────────────────────────────────────────────────────────── */
interface SearchInputProps {
  initialValue: string;
  onDebouncedChange: (value: string) => void;
}

function SearchInput({ initialValue, onDebouncedChange }: SearchInputProps) {
  const [draft, setDraft] = useState(initialValue);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = (value: string) => {
    setDraft(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onDebouncedChange(value);
    }, DEBOUNCE_MS);
  };

  const handleClear = () => {
    setDraft('');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    onDebouncedChange('');
  };

  return (
    <div className="relative">
      <Search
        size={14}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
      />
      <input
        id="catalog-search"
        type="text"
        role="searchbox"
        autoComplete="off"
        value={draft}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Назва товару..."
        className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-8 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-indigo-500 dark:focus:ring-indigo-900/50 [&::-webkit-search-cancel-button]:appearance-none"
        aria-label="Пошук товарів"
      />
      {draft && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
          aria-label="Очистити пошук"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────── */

export function CatalogFilters({
  filters,
  onFilterChange,
  onReset,
  totalResults,
  isLoading,
}: CatalogFiltersProps) {
  const { categories } = useCategories();
  const [mobileOpen, setMobileOpen] = useState(false);

  const hasActiveFilters =
    !!filters.q ||
    !!filters.category ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined;

  // Propagate debounced search value to URL
  const handleSearchChange = (value: string) => {
    onFilterChange({ q: value || undefined });
  };

  return (
    <div className="w-full">
      {/* ─── Mobile: toggle button ─── */}
      <div className="flex items-center justify-between sm:hidden mb-3">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-xs transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          aria-expanded={mobileOpen}
          aria-controls="catalog-filters-panel"
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          Фільтри
          {hasActiveFilters && (
            <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
              !
            </span>
          )}
          <ChevronDown
            size={14}
            aria-hidden="true"
            className={`transition-transform duration-200 ${mobileOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
          >
            Скинути всі
          </button>
        )}
      </div>

      {/* ─── Filter panel ─── */}
      <div
        id="catalog-filters-panel"
        className={`
          flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-xs
          dark:border-zinc-800 dark:bg-zinc-900
          sm:flex sm:flex-row sm:flex-wrap sm:items-end sm:gap-3
          ${mobileOpen ? 'flex' : 'hidden sm:flex'}
        `}
      >
        {/* Search — key resets the component on external URL change */}
        <div className="relative flex-1 min-w-[180px]">
          <label
            htmlFor="catalog-search"
            className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
          >
            Пошук
          </label>
          <SearchInput
            key={filters.q ?? ''}
            initialValue={filters.q ?? ''}
            onDebouncedChange={handleSearchChange}
          />
        </div>

        {/* Category */}
        <div className="min-w-[150px]">
          <label
            htmlFor="catalog-category"
            className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
          >
            Категорія
          </label>
          <select
            id="catalog-category"
            value={filters.category ?? ''}
            onChange={(e) => onFilterChange({ category: e.target.value || undefined })}
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-indigo-500 dark:focus:ring-indigo-900/50"
            aria-label="Фільтр за категорією"
          >
            <option value="">Всі категорії</option>
            {categories.map((cat: CanonicalCategory) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat] ?? cat}
              </option>
            ))}
          </select>
        </div>

        {/* Price range */}
        <div className="flex gap-2 items-end">
          <div>
            <label
              htmlFor="catalog-min-price"
              className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
            >
              Від ($)
            </label>
            <input
              id="catalog-min-price"
              type="number"
              min={0}
              value={filters.minPrice ?? ''}
              onChange={(e) =>
                onFilterChange({ minPrice: e.target.value ? Number(e.target.value) : undefined })
              }
              placeholder="0"
              className="w-24 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-indigo-500 dark:focus:ring-indigo-900/50"
              aria-label="Мінімальна ціна"
            />
          </div>
          <div>
            <label
              htmlFor="catalog-max-price"
              className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
            >
              До ($)
            </label>
            <input
              id="catalog-max-price"
              type="number"
              min={0}
              value={filters.maxPrice ?? ''}
              onChange={(e) =>
                onFilterChange({ maxPrice: e.target.value ? Number(e.target.value) : undefined })
              }
              placeholder="∞"
              className="w-24 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-indigo-500 dark:focus:ring-indigo-900/50"
              aria-label="Максимальна ціна"
            />
          </div>
        </div>

        {/* Sort */}
        <div className="min-w-[170px]">
          <label
            htmlFor="catalog-sort"
            className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400"
          >
            Сортування
          </label>
          <select
            id="catalog-sort"
            value={filters.sort ?? ''}
            onChange={(e) =>
              onFilterChange({ sort: (e.target.value as ProductSortOption) || undefined })
            }
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-indigo-500 dark:focus:ring-indigo-900/50"
            aria-label="Порядок сортування"
          >
            <option value="">За замовчуванням</option>
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Reset — inline on sm+ */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="hidden sm:inline-flex items-center gap-1.5 self-end rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50 hover:text-rose-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-rose-400"
            aria-label="Скинути всі фільтри"
          >
            <X size={14} />
            Скинути
          </button>
        )}
      </div>

      {/* Result count */}
      <div className="mt-3 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span>
          {isLoading
            ? 'Пошук...'
            : totalResults !== undefined
              ? `${totalResults} ${pluralize(totalResults, 'товар', 'товари', 'товарів')}`
              : ''}
        </span>
        {filters.sort && (
          <span className="text-zinc-400 dark:text-zinc-500">
            {SORT_OPTIONS.find((o) => o.value === filters.sort)?.label}
          </span>
        )}
      </div>
    </div>
  );
}

function pluralize(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(n) % 100;
  const mod10 = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}
