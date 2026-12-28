import { useEffect, useEffectEvent } from "react";

/** Calls `onSubmit` on Ctrl+Enter (Cmd+Enter on a Mac) from anywhere on the page except inside a form, which has its own Enter. */
export function useSubmitShortcut(onSubmit: () => void, enabled: boolean): void {
  const submit = useEffectEvent(onSubmit);

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey) || e.repeat) return;
      if (e.target instanceof Element && e.target.closest("form")) return;
      // Also stops the key from clicking a focused button or adding a line to the seed box.
      e.preventDefault();
      submit();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled]);
}
