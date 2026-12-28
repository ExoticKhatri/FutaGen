import { useCallback, useEffect, useState } from "react";
import { fetchProfiles } from "@/services/datingService";
import type { ProfilesResult } from "@/types/dating";

/** The feed's profiles; `result` is null while loading. They are kept when the user leaves the page and comes back. */
export function useProfiles() {
  const [result, setResult] = useState<ProfilesResult | null>(null);

  useEffect(() => {
    if (result) return;
    let cancelled = false;
    void fetchProfiles().then((loaded) => {
      if (!cancelled) setResult(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [result]);

  const retry = useCallback(() => setResult(null), []);
  return { result, retry };
}
