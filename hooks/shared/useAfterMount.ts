import { useEffect, useEffectEvent } from "react";

/**
 * Runs `read` once, right after the first render. For values only the browser knows (its storage): the first
 * render then matches the server's, and the stored value is applied straight after.
 */
export function useAfterMount(read: () => void): void {
  const run = useEffectEvent(read);

  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) run();
    });
    return () => {
      cancelled = true;
    };
  }, []);
}
