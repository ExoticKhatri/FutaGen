import type { ReactNode } from "react";
import { CAPS_LABEL } from "@/utils/labels";

interface BlockProps {
  label: string;
  /** Mono value on the right of the header. */
  value?: string;
  /** Small control on the right of the header (e.g. a copy button). */
  action?: ReactNode;
  children?: ReactNode;
}

/** A bordered card with a labelled header. */
export default function Block({ label, value, action, children }: BlockProps) {
  return (
    <div className="space-y-2.5 rounded-xl border border-border bg-surface-raised/60 p-3">
      <div className="flex min-h-6 items-center justify-between gap-2 pl-1">
        <span className={`${CAPS_LABEL} text-muted`}>{label}</span>
        <div className="flex min-w-0 items-center gap-2">
          {value && (
            <span title={value} className="truncate font-mono text-[11px] text-foreground/90">
              {value}
            </span>
          )}
          {action}
        </div>
      </div>
      {children}
    </div>
  );
}
