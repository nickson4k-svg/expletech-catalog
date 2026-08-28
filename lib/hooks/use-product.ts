'use client';

import { useState, useCallback, useEffect } from 'react';
import { fetchProductById, ApiError } from '@/lib/mock-api';
import { normalizeProduct } from '@/lib/adapters/product-adapter';
import { Product } from '@/lib/types/product';

export interface UseProductResult {
  product: Product | null;
  isLoading: boolean;
  error: {
    status?: number;
    message: string;
    is502: boolean;
    is404: boolean;
  } | null;
  retry: () => void;
}

export function useProduct(id: string): UseProductResult {
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<UseProductResult['error']>(null);
  const [retryCount, setRetryCount] = useState(0);

  const retry = useCallback(() => {
    setRetryCount((n) => n + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    // All setState calls happen asynchronously inside .then()/.catch() callbacks,
    // NOT synchronously in the effect body — satisfies react-hooks/set-state-in-effect.
    void fetchProductById(id, controller.signal)
      .then((raw) => {
        if (controller.signal.aborted) return;
        setProduct(normalizeProduct(raw));
        setIsLoading(false);
        setError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }

        let status: number | undefined;
        let message = 'Не вдалося завантажити товар.';

        if (err instanceof ApiError) {
          status = err.status;
          if (err.status === 502) {
            message =
              'Помилка шлюзу (502 Bad Gateway): сервер, на якому зберігається цей товар, тимчасово недоступний.';
          } else if (err.status === 404) {
            message = 'Товар не знайдено (404).';
          } else {
            message = `Помилка сервера (${err.status}): ${err.message}`;
          }
        } else if (err instanceof Error) {
          message = err.message;
        }

        setError({ status, message, is502: status === 502, is404: status === 404 });
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [id, retryCount]);

  return { product, isLoading, error, retry };
}
