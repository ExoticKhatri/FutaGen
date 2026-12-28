import { useEffect, useEffectEvent, useRef, type RefObject } from "react";

/**
 * For popovers: while `active`, a press outside the returned element or Escape calls `onDismiss`.
 * Escape also hands focus back to `trigger`; after a press, focus stays where the user pressed.
 */
export function useDismiss(active: boolean, onDismiss: () => void, trigger: RefObject<HTMLElement | null>): RefObject<HTMLDivElement | null> {
  const root = useRef<HTMLDivElement>(null);

  const onPointerDown = useEffectEvent((e: PointerEvent) => {
    if (!root.current?.contains(e.target as Node)) onDismiss();
  });
  const onKeyDown = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    onDismiss();
    trigger.current?.focus();
  });

  useEffect(() => {
    if (!active) return;
    const press = (e: PointerEvent) => onPointerDown(e);
    const key = (e: KeyboardEvent) => onKeyDown(e);
    document.addEventListener("pointerdown", press);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("keydown", key);
    };
  }, [active]);

  return root;
}
