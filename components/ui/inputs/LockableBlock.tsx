"use client";

import type { ReactNode } from "react";
import { Lock, LockOpen } from "lucide-react";
import { ICON_BUTTON, ICON_BUTTON_SHAPE, lockTitle } from "@/utils/buttons";
import { CAPS_LABEL } from "@/utils/labels";

interface LockableBlockProps {
  label: string;
  /** The current value in words, shown beside the lock. */
  value: string;
  locked: boolean;
  onToggleLock: () => void;
  disabled?: boolean;
  children: ReactNode;
}

/** One control with its own lock: a labelled card that turns accent while locked. */
export default function LockableBlock({ label, value, locked, onToggleLock, disabled = false, children }: LockableBlockProps) {
  return (
    <div
      className={`space-y-3 rounded-xl border p-3 transition-colors ${
        locked ? "border-accent/30 bg-accent/5" : "border-border bg-surface-raised/60"
      }`}
    >
      <div className="flex items-center justify-between gap-2 pl-1">
        <span className={`${CAPS_LABEL} ${locked ? "text-accent/70" : "text-muted"}`}>
          {label}
        </span>
        <div className="flex min-w-0 items-center gap-2">
          <span title={value} className={`truncate font-mono text-[11px] ${locked ? "text-accent/90" : "text-foreground/90"}`}>{value}</span>
          <button
            type="button"
            onClick={onToggleLock}
            disabled={disabled}
            aria-pressed={locked}
            aria-label={locked ? `Unlock ${label}` : `Lock ${label}`}
            title={lockTitle(locked)}
            className={locked ? `${ICON_BUTTON_SHAPE} border-accent/30 bg-accent/10 text-accent` : ICON_BUTTON}
          >
            {locked ? <Lock size={11} /> : <LockOpen size={11} />}
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}
