'use client';

import { useSyncExternalStore } from 'react';
import { Sun, Moon, Laptop } from 'lucide-react';

export type Theme = 'light' | 'dark' | 'system';

function applyThemeToDOM(theme: Theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.remove('light', 'dark');

  if (theme === 'dark') {
    root.classList.add('dark');
  } else if (theme === 'light') {
    root.classList.add('light');
  } else {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      root.classList.add('dark');
    }
  }
}

// External store for theme to avoid cascading renders / setState in effect
let currentTheme: Theme = 'system';
const listeners = new Set<() => void>();

function themeStoreSubscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getThemeSnapshot(): Theme {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('theme') as Theme | null;
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      currentTheme = saved;
      applyThemeToDOM(saved);
    }
  }
  return currentTheme;
}

function getThemeServerSnapshot(): Theme {
  return 'system';
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    themeStoreSubscribe,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  const cycleTheme = () => {
    const next: Theme = theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system';
    currentTheme = next;
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', next);
      applyThemeToDOM(next);
    }
    listeners.forEach((l) => l());
  };

  return (
    <button
      type="button"
      onClick={cycleTheme}
      className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-xs transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
      aria-label={`Поточна тема: ${theme}. Натисніть для зміни`}
      title={`Тема: ${theme} (натисніть для перемикання)`}
    >
      {theme === 'light' && <Sun size={15} className="text-amber-500" />}
      {theme === 'dark' && <Moon size={15} className="text-indigo-400" />}
      {theme === 'system' && <Laptop size={15} className="text-zinc-500" />}
      <span className="capitalize">
        {theme === 'system' ? 'Авто' : theme === 'light' ? 'Світла' : 'Темна'}
      </span>
    </button>
  );
}
