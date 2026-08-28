'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchProducts, ApiError } from '@/lib/mock-api';
import { normalizeProductPage } from '@/lib/adapters/product-adapter';
import { NormalizedProductPage, ProductFilters } from '@/lib/types/product';

export interface UseProductsResult {
  data: NormalizedProductPage | null;
  isLoading: boolean;
  error: {
    status?: number;
    message: string;
    is503: boolean;
    is502: boolean;
  } | null;
  retry: () => void;
}

export function useProducts(filters: ProductFilters): UseProductsResult {
  const [data, setData] = useState<NormalizedProductPage | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<UseProductsResult['error']>(null);
  const [retryTrigger, setRetryTrigger] = useState<number>(0);

  // Лічильник запитів для захисту від race conditions на рівні JS-рантайму
  const lastRequestIdRef = useRef<number>(0);

  const retry = useCallback(() => {
    setRetryTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    // Новий AbortController для поточного запиту
    const controller = new AbortController();
    const requestId = ++lastRequestIdRef.current;

    async function loadData() {
      setIsLoading(true);
      setError(null);
      try {
        const rawPage = await fetchProducts(
          {
            q: filters.q,
            category: filters.category,
            minPrice: filters.minPrice,
            maxPrice: filters.maxPrice,
            sort: filters.sort,
            page: filters.page,
            pageSize: filters.pageSize,
          },
          controller.signal
        );

        // Якщо це не найсвіжіший запит або він був скасований — ігноруємо результат
        if (requestId !== lastRequestIdRef.current || controller.signal.aborted) {
          return;
        }

        const normalized = normalizeProductPage(rawPage);
        setData(normalized);
        setIsLoading(false);
      } catch (err: unknown) {
        // Якщо запит було скасовано через AbortController — не вважаємо це помилкою
        if (controller.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }

        if (requestId !== lastRequestIdRef.current) {
          return;
        }

        let status: number | undefined;
        let message = 'Не вдалося завантажити товари. Будь ласка, спробуйте ще раз.';

        if (err instanceof ApiError) {
          status = err.status;
          if (err.status === 503) {
            message = 'Сервіс тимчасово недоступний (503 Service Unavailable). Можливо, запит містить нестабільні параметри.';
          } else if (err.status === 502) {
            message = 'Помилка шлюзу (502 Bad Gateway). Спробуйте повторити запит.';
          } else {
            message = `Помилка сервера (${err.status}): ${err.message}`;
          }
        } else if (err instanceof Error) {
          message = err.message;
        }

        setError({
          status,
          message,
          is503: status === 503,
          is502: status === 502,
        });
        setIsLoading(false);
      }
    }

    void loadData();

    return () => {
      // Скасовуємо активний мережевий запит при зміні фільтрів або анмаунті
      controller.abort();
    };
  }, [
    filters.q,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.sort,
    filters.page,
    filters.pageSize,
    retryTrigger,
  ]);

  return {
    data,
    isLoading,
    error,
    retry,
  };
}
