import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { CAPS_LABEL } from "@/utils/labels";

interface EmptyProps {
  /** The message. */
  children: ReactNode;
  /** Defaults to a warning sign when `danger` is set. */
  icon?: ReactNode;
  action?: ReactNode;
  /** A failure: announced to screen readers, and set in normal text because it can be long. */
  danger?: boolean;
}

/** Dashed placeholder used for every empty state. */
export default function Empty({ children, icon, action, danger = false }: EmptyProps) {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center rounded-xl border border-dashed border-border bg-surface-raised/40 p-4">
      <div className="flex max-w-full flex-col items-center gap-2 text-center text-muted">
        {icon ?? (danger && <AlertTriangle size={18} className="text-danger" />)}
        {danger ? (
          <p role="alert" className="max-w-full wrap-break-word font-mono text-[11px] text-danger/80">
            {children}
          </p>
        ) : (
          <span className={CAPS_LABEL}>{children}</span>
        )}
        {action}
      </div>
    </div>
  );
}
