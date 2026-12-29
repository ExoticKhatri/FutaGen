import { useCallback, useEffect, useRef, useState } from "react";
import { feedVersion, fetchProfiles } from "@/services/datingService";
import type { ProfilesResult } from "@/types/dating";

/** Adds older demons at the end. A failed page changes nothing, so the next swipe asks again. */
function append(loaded: ProfilesResult, older: ProfilesResult): ProfilesResult {
  if (older.error) return loaded;
  const known = new Set(loaded.profiles.map((profile) => profile.id));
  return { ...older, profiles: [...loaded.profiles, ...older.profiles.filter((profile) => !known.has(profile.id))] };
}

/**
 * The feed's profiles; `result` is null while loading. They are kept when the user leaves the page and comes
 * back, unless a demon was made or deleted in between.
 */
export function useProfiles() {
  const [result, setResult] = useState<ProfilesResult | null>(null);
  const loadedVersion = useRef(-1);
  const loadingMore = useRef(false);

  // Runs again each time the page is shown.
  useEffect(() => {
    const version = feedVersion();
    if (result && loadedVersion.current === version) return;
    let cancelled = false;
    void fetchProfiles(null).then((loaded) => {
      if (cancelled) return;
      loadedVersion.current = version;
      // An old list is better than an error in its place.
      setResult((shown) => (loaded.error && shown && shown.profiles.length > 0 ? shown : loaded));
    });
    return () => {
      cancelled = true;
    };
  }, [result]);

  const retry = useCallback(() => setResult(null), []);

  const cursor = result?.nextCursor ?? null;
  const loadMore = useCallback(async () => {
    if (!cursor || loadingMore.current) return;
    loadingMore.current = true;
    const older = await fetchProfiles(cursor);
    loadingMore.current = false;
    // The list may have been loaded anew meanwhile; then this page no longer belongs to it.
    setResult((shown) => (shown?.nextCursor === cursor ? append(shown, older) : shown));
  }, [cursor]);

  return { result, retry, loadMore };
}
