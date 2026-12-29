import "server-only";
import type { LoadedPages } from "@/lib/library/pages";

const KEEP_MS = 30_000;
/** Cloudinary's search can miss a change for a few seconds, so nothing is kept right after one. */
const SETTLE_MS = 10_000;
const MAX_PAGES = 50;

interface Entry<T> {
  page: Promise<T>;
  expiresAt: number;
}

/**
 * Remembers library pages for a short time, so opening the tab is quick and reloading it over and over
 * doesn't use up Cloudinary's request limit. Requests for the same page at the same time share one call.
 */
export function createPageCache<T = LoadedPages>(now: () => number = Date.now) {
  const entries = new Map<string, Entry<T>>();
  let settledAt = 0;

  return {
    get(cursor: string | null, load: () => Promise<T>): Promise<T> {
      if (now() < settledAt) return load();
      const key = cursor ?? "";
      const known = entries.get(key);
      if (known && now() < known.expiresAt) return known.page;

      const entry: Entry<T> = { page: load(), expiresAt: now() + KEEP_MS };
      entries.delete(key);
      entries.set(key, entry);
      const oldest = entries.keys().next().value;
      if (entries.size > MAX_PAGES && oldest !== undefined) entries.delete(oldest);
      // A failure is never kept, so Retry really asks again.
      entry.page.catch(() => {
        if (entries.get(key) === entry) entries.delete(key);
      });
      return entry.page;
    },
    /** Call after an image was saved or deleted. */
    clear(): void {
      entries.clear();
      settledAt = now() + SETTLE_MS;
    },
  };
}

// Next can load this file once for the routes and once for the actions; both must share one cache.
const shared = globalThis as typeof globalThis & { futagenLibraryPages?: ReturnType<typeof createPageCache<LoadedPages>> };
export const libraryPageCache = (shared.futagenLibraryPages ??= createPageCache());
