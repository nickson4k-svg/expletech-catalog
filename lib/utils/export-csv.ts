import { Product } from '@/lib/types/product';

/**
 * Exports products array to a UTF-8 encoded CSV file.
 * Includes BOM (\uFEFF) for proper Ukrainian / Cyrillic character support in Excel.
 */
export function exportProductsToCSV(products: Product[], filenamePrefix = 'catalog-export'): void {
  if (!products || products.length === 0) return;

  const headers = [
    'ID',
    'Назва',
    'Категорія',
    'Ціна (USD)',
    'Рейтинг',
    'В наявності',
    'Кількість (шт)',
    'Теги',
    'Дата створення',
    'Опис',
  ];

  const escapeCSV = (value: string | number | boolean): string => {
    const stringValue = String(value);
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  };

  const rows = products.map((p) => [
    escapeCSV(p.id),
    escapeCSV(p.title),
    escapeCSV(p.category),
    escapeCSV(p.price),
    escapeCSV(p.rating.hasRating ? p.rating.formatted : 'Без оцінки'),
    escapeCSV(!p.isOutOfStock ? 'Так' : 'Ні'),
    escapeCSV(p.stock),
    escapeCSV(p.tags.join('; ')),
    escapeCSV(p.createdDate.toISOString().split('T')[0]),
    escapeCSV(p.description),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

  // \uFEFF BOM for UTF-8 in Excel
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];

  link.setAttribute('href', url);
  link.setAttribute('download', `${filenamePrefix}-${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
