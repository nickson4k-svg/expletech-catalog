'use client';

import { useState, useEffect } from 'react';
import { fetchCategories, ApiError } from '@/lib/mock-api';
import { CanonicalCategory } from '@/lib/types/product';

interface UseCategoriesResult {
  categories: CanonicalCategory[];
  isLoading: boolean;
  error: string | null;
}

export function useCategories(): UseCategoriesResult {
  const [categories, setCategories] = useState<CanonicalCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setIsLoading(true);
      try {
        const data = await fetchCategories(controller.signal);
        if (!controller.signal.aborted) {
          setCategories(data);
        }
      } catch (err: unknown) {
        if (controller.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        const message = err instanceof ApiError ? err.message : 'Не вдалося завантажити категорії';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  return { categories, isLoading, error };
}
