import { useCallback, useEffect, useState } from "react";
import { isBlockable, type PhaseId } from "@/lib/flow/phases";

const STORAGE_KEY = "futagen:blocked_phases";

/** Reads the stored plan, dropping anything that is not a blockable phase id (storage is untrusted input). */
function readBlocked(): ReadonlySet<PhaseId> {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return new Set(Array.isArray(parsed) ? parsed.filter(isBlockable) : []);
  } catch {
    return new Set();
  }
}

/**
 * Which phases of the flow the user has blocked. Persisted, so the plan survives a reload;
 * loaded after mount so the first render matches the server.
 */
export function useFlowPlan() {
  const [blocked, setBlocked] = useState<ReadonlySet<PhaseId>>(() => new Set());

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) setBlocked(readBlocked());
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggle = useCallback(
    (id: PhaseId) => {
      if (!isBlockable(id)) return;
      const next = new Set(blocked);
      if (!next.delete(id)) next.add(id);
      setBlocked(next);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    },
    [blocked]
  );

  return { blocked, toggle };
}
