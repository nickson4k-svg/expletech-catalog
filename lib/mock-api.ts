/**
 * Expletech — mock API для тестового завдання.
 *
 * НЕ РЕДАГУВАТИ і не підміняти статичним JSON. Уся робота — навколо цього файлу.
 *
 * Це навмисно нестабільний бекенд. Він поводиться так само у тебе і в нас:
 * жодного Math.random() і жодного прихованого стану тут немає — поведінка залежить
 * тільки від аргументів, тож вона однакова на сервері, на клієнті й після деплою.
 * Якщо щось "мигає" — це не флак, це відтворюваний баг, і його видно однаково з обох боків.
 */

export type Category = 'audio' | 'wearables' | 'cameras' | 'laptops' | 'peripherals';

/** Сира форма відповіді сервера. Так, вона неохайна. Бекенд не наш. */
export interface RawProduct {
  id: string;
  title: string;
  /** Іноді число, іноді рядок на кшталт "129.00". */
  price: number | string;
  currency: 'USD';
  /** Приходить у різному регістрі: "audio", "Audio", "AUDIO". */
  category: string;
  image: string;
  /** Може бути null або відсутнім. */
  description?: string | null;
  /** 0..5, але -1 означає "оцінок ще немає". */
  rating?: number;
  stock: number;
  createdAt: string;
  tags?: string[];
}

export interface ProductQuery {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'rating_desc';
  page?: number;
  pageSize?: number;
}

export interface ProductPage {
  items: RawProduct[];
  total: number;
  page: number;
  pageSize: number;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

/* ------------------------------------------------------------------ */
/* Каталог: детермінований, однаковий у всіх                           */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CATEGORIES: Category[] = ['audio', 'wearables', 'cameras', 'laptops', 'peripherals'];

const NOUNS: Record<Category, string[]> = {
  audio: ['Studio Headphones', 'Bookshelf Speaker', 'Field Recorder', 'DAC Amp', 'Lavalier Mic'],
  wearables: ['Fitness Band', 'Dive Watch', 'Sleep Ring', 'Trail GPS', 'Heart Monitor'],
  cameras: ['Mirrorless Body', 'Prime Lens', 'Gimbal', 'Action Cam', 'Light Meter'],
  laptops: ['Ultrabook 14"', 'Workstation 16"', 'Convertible 13"', 'Dock Station', 'Travel Hub'],
  peripherals: ['Mechanical Keyboard', 'Vertical Mouse', 'Stream Deck', 'USB-C Monitor', 'Desk Mat'],
};

const BRANDS = ['Norlen', 'Kestra', 'Vaimo', 'Höglund', 'Priya', 'Arcum', 'Tenby', 'Skarn'];

function buildCatalog(): RawProduct[] {
  const rand = mulberry32(20260827);
  const items: RawProduct[] = [];

  for (let i = 0; i < 137; i++) {
    const category = CATEGORIES[Math.floor(rand() * CATEGORIES.length)];
    const noun = NOUNS[category][Math.floor(rand() * NOUNS[category].length)];
    const brand = BRANDS[Math.floor(rand() * BRANDS.length)];
    const price = Math.round((12 + rand() * 3400) * 100) / 100;
    const daysAgo = Math.floor(rand() * 900);

    const caseRoll = rand();
    const categoryOut =
      caseRoll < 0.72
        ? category
        : caseRoll < 0.9
          ? category.toUpperCase()
          : category[0].toUpperCase() + category.slice(1);

    items.push({
      id: `p_${(i + 1).toString().padStart(3, '0')}`,
      title: `${brand} ${noun}`,
      price: rand() < 0.2 ? price.toFixed(2) : price,
      currency: 'USD',
      category: categoryOut,
      image: `https://picsum.photos/seed/${i + 1}/600/600`,
      description:
        rand() < 0.12
          ? null
          : `${noun} від ${brand}. Зібрано для щоденного використання: чесні матеріали, ремонтопридатність, без зайвого.`,
      rating: rand() < 0.08 ? -1 : Math.round(rand() * 50) / 10,
      stock: rand() < 0.15 ? 0 : Math.floor(rand() * 60),
      createdAt: new Date(Date.UTC(2026, 7, 27) - daysAgo * 86_400_000).toISOString(),
      tags: rand() < 0.25 ? undefined : ['new', 'sale', 'restock'].filter(() => rand() < 0.4),
    });
  }
  return items;
}

const CATALOG = buildCatalog();

/* ------------------------------------------------------------------ */
/* Детермінована поведінка мережі                                      */
/* ------------------------------------------------------------------ */

/**
 * Затримка обернено залежить від довжини пошукового запиту:
 * "i" → 1550мс, "iph" → 1050мс, "iphone" → 300мс.
 * Тобто відповідь на коротший (старіший) запит приходить ПІЗНІШЕ за свіжіший.
 */
function latencyFor(query: ProductQuery): number {
  const len = (query.q ?? '').length;
  return Math.min(1800, Math.max(250, 1800 - len * 250));
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

function priceOf(p: RawProduct): number {
  return typeof p.price === 'string' ? Number.parseFloat(p.price) : p.price;
}

export async function fetchProducts(query: ProductQuery = {}, signal?: AbortSignal): Promise<ProductPage> {
  await sleep(latencyFor(query), signal);

  // Сервіс стабільно не витримує запити рівно з трьох символів.
  if ((query.q ?? '').trim().length === 3) {
    throw new ApiError(503, 'Service Unavailable');
  }

  const { q, category, minPrice, maxPrice, sort, page = 1, pageSize = 12 } = query;

  const rows = CATALOG.filter((p) => {
    if (q && !p.title.toLowerCase().includes(q.toLowerCase())) return false;
    if (category && p.category.toLowerCase() !== category.toLowerCase()) return false;
    if (minPrice != null && priceOf(p) < minPrice) return false;
    if (maxPrice != null && priceOf(p) > maxPrice) return false;
    return true;
  });

  rows.sort((a, b) => {
    switch (sort) {
      case 'price_asc': return priceOf(a) - priceOf(b);
      case 'price_desc': return priceOf(b) - priceOf(a);
      case 'rating_desc': return (b.rating ?? 0) - (a.rating ?? 0);
      case 'newest': return b.createdAt.localeCompare(a.createdAt);
      default: return 0;
    }
  });

  const start = (page - 1) * pageSize;
  return { items: rows.slice(start, start + pageSize), total: rows.length, page, pageSize };
}

export async function fetchProductById(id: string, signal?: AbortSignal): Promise<RawProduct> {
  await sleep(600, signal);

  // Шард, на якому лежать ці записи, лежить.
  if (id.endsWith('7')) {
    throw new ApiError(502, 'Bad Gateway');
  }

  const found = CATALOG.find((p) => p.id === id);
  if (!found) throw new ApiError(404, `Product ${id} not found`);
  return found;
}

/** Категорії в канонічному вигляді. Цей ендпоінт стабільний. */
export async function fetchCategories(signal?: AbortSignal): Promise<Category[]> {
  await sleep(200, signal);
  return [...CATEGORIES];
}
