# Expletech Catalog

Тестове завдання: каталог товарів на навмисно нестабільному бекенді.

## Встановлення залежностей

```bash
npm install
```

## Запуск локально

```bash
npm run dev
```

Відкрий [http://localhost:3000](http://localhost:3000) у браузері.

---

## Стек

- **Next.js 16** (App Router, Turbopack)
- **TypeScript** `strict: true`
- **Tailwind CSS v4**
- **lucide-react** (іконки)
- Без сторонніх бібліотек для стану, форм чи запитів

## Структура

```
lib/
  mock-api.ts          # ← не редагувати
  types/product.ts     # Нормалізовані типи (Product, ProductRating)
  adapters/            # Нормалізація RawProduct → Product
  hooks/               # useProducts, useProduct, useCatalogUrl, useCategories
app/
  page.tsx             # Каталог (/)
  products/[id]/       # Сторінка товару
components/
  catalog/             # CatalogView, фільтри, пагінація, помилки
  product/             # ProductCard, Quick View модалка, деталі
```
