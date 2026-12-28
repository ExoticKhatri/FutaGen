import { useState } from "react";
import { useAfterMount } from "@/hooks/shared/useAfterMount";
import { useStableCallback } from "@/hooks/shared/useStableCallback";
import { isBlockable, type PhaseId } from "@/lib/flow/phases";
import { BLOCKED_PHASES_STORAGE_KEY } from "@/lib/storage/keys";
import { readStoredJson, writeStored } from "@/lib/storage/safeStorage";

/** Reads the stored plan, dropping anything that is not a blockable phase id (storage is untrusted input). */
function readBlocked(): ReadonlySet<PhaseId> {
  const stored = readStoredJson(BLOCKED_PHASES_STORAGE_KEY);
  return new Set(Array.isArray(stored) ? stored.filter(isBlockable) : []);
}

/** Which phases of the flow the user has blocked. Remembered, so the plan survives a reload. */
export function useFlowPlan() {
  const [blocked, setBlocked] = useState<ReadonlySet<PhaseId>>(() => new Set());
  useAfterMount(() => setBlocked(readBlocked()));

  const toggle = useStableCallback((id: PhaseId) => {
    if (!isBlockable(id)) return;
    const next = new Set(blocked);
    if (!next.delete(id)) next.add(id);
    setBlocked(next);
    writeStored(BLOCKED_PHASES_STORAGE_KEY, JSON.stringify([...next]));
  });

  return { blocked, toggle };
}
