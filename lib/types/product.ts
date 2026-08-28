export type CanonicalCategory = 'audio' | 'wearables' | 'cameras' | 'laptops' | 'peripherals';

export interface ProductRating {
  hasRating: boolean;
  value: number; // 0 if hasRating is false, otherwise 0..5
  formatted: string; // "4.5" or "Немає оцінок"
}

export interface Product {
  id: string;
  title: string;
  price: number; // Normalized strictly as a number
  formattedPrice: string; // "$129.00"
  currency: 'USD';
  category: CanonicalCategory;
  rawCategory: string; // original string for debugging if needed
  image: string;
  description: string; // guaranteed non-null, fallback if missing
  rating: ProductRating;
  stock: number;
  isOutOfStock: boolean;
  createdAt: string;
  createdDate: Date;
  tags: string[]; // guaranteed array
}

export type ProductSortOption = 'price_asc' | 'price_desc' | 'newest' | 'rating_desc';

export interface ProductFilters {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSortOption;
  page?: number;
  pageSize?: number;
}

export interface NormalizedProductPage {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
