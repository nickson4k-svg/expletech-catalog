'use client';

import { useCallback, useMemo } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { ProductFilters, ProductSortOption } from '@/lib/types/product';

const PAGE_SIZE = 12;

/**
 * Єдине джерело правди для фільтрів каталогу:
 * зчитує з URL searchParams і записує через router.replace.
 * router.replace — не push — щоб не засмічувати history стек
 * при кожному натисканні клавіші у полі пошуку.
 */
export function useCatalogUrl() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /** Зчитує поточні фільтри з URL */
  const filters = useMemo((): ProductFilters => {
    const q = searchParams.get('q') ?? undefined;
    const category = searchParams.get('category') ?? undefined;
    const minPriceRaw = searchParams.get('minPrice');
    const maxPriceRaw = searchParams.get('maxPrice');
    const sortRaw = searchParams.get('sort');
    const pageRaw = searchParams.get('page');

    const minPrice = minPriceRaw !== null ? Number(minPriceRaw) : undefined;
    const maxPrice = maxPriceRaw !== null ? Number(maxPriceRaw) : undefined;

    const VALID_SORTS: ProductSortOption[] = ['price_asc', 'price_desc', 'newest', 'rating_desc'];
    const sort = VALID_SORTS.includes(sortRaw as ProductSortOption)
      ? (sortRaw as ProductSortOption)
      : undefined;

    const page = pageRaw !== null ? Math.max(1, parseInt(pageRaw, 10)) : 1;

    return {
      q,
      category,
      minPrice: minPrice !== undefined && Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: maxPrice !== undefined && Number.isFinite(maxPrice) ? maxPrice : undefined,
      sort,
      page,
      pageSize: PAGE_SIZE,
    };
  }, [searchParams]);

  /**
   * Оновлює URL через router.replace.
   * При будь-якій зміні фільтра (крім page) скидає page на 1.
   */
  const setFilters = useCallback(
    (patch: Partial<ProductFilters> & { _keepPage?: boolean }) => {
      const { _keepPage, ...rest } = patch;
      const next = new URLSearchParams(searchParams.toString());

      // Визначаємо, чи змінюється щось крім page
      const isFilterChange = Object.keys(rest).some((k) => k !== 'page');
      if (isFilterChange && !_keepPage) {
        next.set('page', '1');
      }

      const setOrDelete = (key: string, value: string | number | undefined) => {
        if (value === undefined || value === '' || value === null) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      };

      if ('q' in rest) setOrDelete('q', rest.q);
      if ('category' in rest) setOrDelete('category', rest.category);
      if ('minPrice' in rest) setOrDelete('minPrice', rest.minPrice);
      if ('maxPrice' in rest) setOrDelete('maxPrice', rest.maxPrice);
      if ('sort' in rest) setOrDelete('sort', rest.sort);
      if ('page' in rest) next.set('page', String(rest.page ?? 1));

      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  const setPage = useCallback(
    (page: number) => setFilters({ page, _keepPage: true }),
    [setFilters]
  );

  const resetFilters = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  return { filters, setFilters, setPage, resetFilters };
}
