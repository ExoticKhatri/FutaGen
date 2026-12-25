import { useState } from "react";

/** Copies text to the clipboard and reports a transient "copied" state for button feedback. */
export function useClipboard(resetMs = 1500) {
  const [copied, setCopied] = useState(false);

  const copy = async (text: string) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), resetMs);
  };

  return { copied, copy };
}
