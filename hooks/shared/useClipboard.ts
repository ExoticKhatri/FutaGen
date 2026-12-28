import { useEffect, useRef, useState } from "react";

const RESULT_SHOWN_MS = 1500;

/** For where the Clipboard API is missing or refused, such as a phone opening the app over plain http. */
function copyWithSelection(text: string): boolean {
  const focused = document.activeElement;
  const area = document.createElement("textarea");
  area.value = text;
  // Read-only keeps the phone keyboard closed, and 16px text keeps iOS from zooming in.
  area.readOnly = true;
  area.style.cssText = "position:fixed;top:0;opacity:0;font-size:16px";
  document.body.append(area);
  area.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    area.remove();
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  }
}

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyWithSelection(text);
  }
}

export type CopyResult = "copied" | "failed";

/** Copies text to the clipboard and reports how it went for a moment, for button feedback. */
export function useClipboard(): { result: CopyResult | null; copy: (text: string) => Promise<void> } {
  const [result, setResult] = useState<CopyResult | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Also runs when the surrounding tab is hidden, so the result can't be left showing without its timer.
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      setResult(null);
    },
    []
  );

  const copy = async (text: string) => {
    if (!text) return;
    const copied = await writeToClipboard(text);
    setResult(copied ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult(null), RESULT_SHOWN_MS);
  };

  return { result, copy };
}
