import { useCallback, useEffect, useState } from "react";
import { fetchLibraryRecord } from "@/services/libraryService";
import type { GenerationRecord } from "@/types/library";

/** A record never changes once saved, so each is fetched once per page load. */
const cache = new Map<string, GenerationRecord>();

export const forgetLibraryRecord = (id: string) => cache.delete(id);

/** The saved details of one image. */
export function useLibraryRecord(id: string) {
  const [result, setResult] = useState<{ id: string; record: GenerationRecord | null; error: string | null } | null>(null);
  /** Goes up by one for each retry, to ask again for the same image. */
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (cache.has(id)) return;
    let cancelled = false;
    void fetchLibraryRecord(id).then(({ record, error }) => {
      if (record) cache.set(id, record);
      if (!cancelled) setResult({ id, record, error });
    });
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  const retry = useCallback(() => {
    setResult(null);
    setAttempt((n) => n + 1);
  }, []);

  const cached = cache.get(id);
  if (cached) return { record: cached, error: null, loading: false, retry };
  const current = result?.id === id ? result : null;
  return { record: current?.record ?? null, error: current?.error ?? null, loading: !current, retry };
}
