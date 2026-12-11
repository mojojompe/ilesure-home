import { useEffect, useState } from 'react';

/** How long a visitor's browser reuses a list before asking the API again. */
const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_PREFIX = 'ilesure-site:';

function readCache<T>(key: string): T[] | null {
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const entry = JSON.parse(raw) as { at?: number; items?: unknown };
    if (typeof entry.at !== 'number' || Date.now() - entry.at > CACHE_TTL_MS || !Array.isArray(entry.items)) return null;
    return entry.items as T[];
  } catch {
    return null; // Storage blocked or the entry is damaged: behave as if there were none.
  }
}

function writeCache<T>(key: string, items: T[]): void {
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ at: Date.now(), items }));
  } catch {
    // Private mode or a full store: the page works the same, it just asks again next time.
  }
}

/**
 * A list of website content from the API.
 *
 * Returns null until it has loaded, and stays null if the API is slow, down or answers
 * badly, so every section renders its built-in content first and swaps only when real
 * content arrives. Lists are kept for five minutes per tab so moving between pages does
 * not ask again.
 *
 * `load` must be a stable function (declared at module level), not one created per render.
 */
export function useSiteContent<T>(key: string, load: (signal: AbortSignal) => Promise<T[] | null>): T[] | null {
  const [items, setItems] = useState<T[] | null>(() => readCache<T>(key));

  useEffect(() => {
    if (readCache<T>(key)) return;
    const controller = new AbortController();
    load(controller.signal).then((result) => {
      if (controller.signal.aborted || !result) return;
      writeCache(key, result);
      setItems(result);
    });
    return () => controller.abort();
  }, [key, load]);

  return items;
}
