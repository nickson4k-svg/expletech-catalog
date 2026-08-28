import { RawProduct, ProductPage } from '@/lib/mock-api';
import { CanonicalCategory, NormalizedProductPage, Product, ProductRating } from '@/lib/types/product';

const KNOWN_CATEGORIES: CanonicalCategory[] = ['audio', 'wearables', 'cameras', 'laptops', 'peripherals'];

/**
 * Нормалізатор сирої сутності товару від бекенду до чистої UI-моделі
 */
export function normalizeProduct(raw: RawProduct): Product {
  // 1. Нормалізація ціни (рядок або число -> гарантовано валідне число)
  const numericPrice =
    typeof raw.price === 'string'
      ? Number.parseFloat(raw.price)
      : typeof raw.price === 'number'
        ? raw.price
        : 0;

  const validPrice = Number.isFinite(numericPrice) ? Math.max(0, numericPrice) : 0;

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: raw.currency || 'USD',
  }).format(validPrice);

  // 2. Нормалізація категорії (case-insensitive)
  const rawCatLower = (raw.category ?? '').toLowerCase().trim();
  const canonicalCategory: CanonicalCategory = KNOWN_CATEGORIES.includes(rawCatLower as CanonicalCategory)
    ? (rawCatLower as CanonicalCategory)
    : 'peripherals';

  // 3. Нормалізація рейтингу (-1 означає відсутність оцінок, 0..5 — реальний бал)
  const rawRating = raw.rating;
  const hasRating = typeof rawRating === 'number' && rawRating >= 0;
  const ratingValue = hasRating ? Math.round(rawRating * 10) / 10 : 0;

  const rating: ProductRating = {
    hasRating,
    value: ratingValue,
    formatted: hasRating ? ratingValue.toFixed(1) : 'Немає оцінок',
  };

  // 4. Безпечний fallback для опису
  const description =
    raw.description && raw.description.trim().length > 0
      ? raw.description.trim()
      : 'Опис товару очікує на оновлення від виробника.';

  // 5. Безпечний fallback для тегів
  const tags = Array.isArray(raw.tags)
    ? raw.tags.filter((t): t is string => typeof t === 'string' && t.length > 0)
    : [];

  const stock = typeof raw.stock === 'number' && !Number.isNaN(raw.stock) ? Math.max(0, raw.stock) : 0;

  return {
    id: raw.id,
    title: raw.title || 'Товар без назви',
    price: validPrice,
    formattedPrice,
    currency: raw.currency || 'USD',
    category: canonicalCategory,
    rawCategory: raw.category || '',
    image: raw.image || 'https://picsum.photos/600/600',
    description,
    rating,
    stock,
    isOutOfStock: stock === 0,
    createdAt: raw.createdAt || new Date().toISOString(),
    createdDate: raw.createdAt ? new Date(raw.createdAt) : new Date(),
    tags,
  };
}

/**
 * Нормалізатор сторінки списку товарів
 */
export function normalizeProductPage(rawPage: ProductPage): NormalizedProductPage {
  const pageSize = rawPage.pageSize > 0 ? rawPage.pageSize : 12;
  const totalPages = Math.max(1, Math.ceil(rawPage.total / pageSize));

  return {
    items: rawPage.items.map(normalizeProduct),
    total: rawPage.total,
    page: rawPage.page,
    pageSize,
    totalPages,
  };
}
