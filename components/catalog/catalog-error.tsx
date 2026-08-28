'use client';

interface CatalogErrorProps {
  error: {
    status?: number;
    message: string;
    is503: boolean;
    is502: boolean;
  };
  onRetry: () => void;
}

export function CatalogError({ error, onRetry }: CatalogErrorProps) {
  return (
    <div
      role="alert"
      className="my-8 flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/50 p-8 text-center dark:border-rose-900/50 dark:bg-rose-950/20"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-400">
        <span className="text-xl font-bold">!</span>
      </div>

      <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
        {error.is503
          ? 'Помилка 503: Сервіс тимчасово недоступний'
          : error.is502
            ? 'Помилка 502: Некоректна відповідь шлюзу'
            : 'Не вдалося завантажити дані'}
      </h3>

      <p className="mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
        {error.message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 focus:outline-hidden focus:ring-2 focus:ring-zinc-950 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        <span>↻</span> Спробувати знову
      </button>
    </div>
  );
}
