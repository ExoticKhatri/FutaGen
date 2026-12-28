"use client";

import { Check, Copy, X } from "lucide-react";
import { ICON_BUTTON, TOUCH_TARGET } from "@/utils/buttons";
import { useClipboard } from "@/hooks/shared/useClipboard";

interface CopyButtonProps {
  text: string;
  label?: string;
}

/** What the button shows for a moment after a press. */
const RESULTS = {
  copied: { Icon: Check, message: "Copied", tint: "border-accent/30 text-accent" },
  failed: { Icon: X, message: "Couldn't copy", tint: "border-danger/40 text-danger" },
} as const;

/** Copies `text`, shows for a moment whether it worked and says so to screen readers. */
export default function CopyButton({ text, label = "Copy" }: CopyButtonProps) {
  const { result, copy } = useClipboard();
  const { Icon, message, tint } = result ? RESULTS[result] : { Icon: Copy, message: "", tint: "" };
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      disabled={!text}
      title={message || label}
      aria-label={message || label}
      className={`${ICON_BUTTON} ${TOUCH_TARGET} ${tint}`}
    >
      <Icon size={11} />
      <span role="status" className="sr-only">
        {message}
      </span>
    </button>
  );
}
