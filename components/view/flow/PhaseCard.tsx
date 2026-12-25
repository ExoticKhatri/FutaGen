import type { ReactNode } from "react";
import { AlertTriangle, Ban, Check, ChevronDown, Circle, Loader2 } from "lucide-react";
import type { RunStatus } from "@/lib/flow/phases";
import { ICON_BUTTON, Switch } from "../parts";

/** What the card's status icon shows: a run status, or "blocked" when the user switched the phase off. */
export type CardStatus = RunStatus | "blocked";

const STATUS: Record<CardStatus, { icon: ReactNode; label: string }> = {
  idle: { icon: <Circle size={12} className="text-muted" />, label: "Not run yet" },
  running: { icon: <Loader2 size={12} className="animate-spin text-accent" />, label: "Running" },
  done: { icon: <Check size={12} className="text-accent" />, label: "Done" },
  error: { icon: <AlertTriangle size={12} className="text-danger" />, label: "Failed" },
  blocked: { icon: <Ban size={12} className="text-muted" />, label: "Blocked" },
};

interface PhaseCardProps {
  index: number;
  label: string;
  status: CardStatus;
  open: boolean;
  onToggleOpen: () => void;
  /** Present only for phases the user can block. */
  onToggleEnabled?: () => void;
  /** Locks the switch while a generation is running. */
  switchDisabled?: boolean;
  children: ReactNode;
}

/** One step of the flow: numbered header with status, an on/off switch where allowed, and a collapsible output. */
export default function PhaseCard({
  index,
  label,
  status,
  open,
  onToggleOpen,
  onToggleEnabled,
  switchDisabled,
  children,
}: PhaseCardProps) {
  const blocked = status === "blocked";
  const { icon, label: statusLabel } = STATUS[status];

  return (
    <section
      className={`space-y-2.5 rounded-xl border p-3 transition-colors ${
        status === "error" ? "border-danger/30 bg-danger/5" : "border-border bg-surface-raised/60"
      }`}
    >
      <header className="flex min-h-6 items-center gap-2 pl-1">
        <span className="font-mono text-[9px] text-muted">{String(index).padStart(2, "0")}</span>
        <h3
          className={`min-w-0 flex-1 truncate text-[9px] font-bold uppercase tracking-[0.2em] ${blocked ? "text-muted" : "text-foreground/90"}`}
        >
          {label}
        </h3>
        <span title={statusLabel} aria-label={statusLabel} className="flex h-6 w-4 shrink-0 items-center justify-center">
          {icon}
        </span>
        {onToggleEnabled && (
          <Switch checked={!blocked} onChange={onToggleEnabled} label={blocked ? `Enable ${label}` : `Block ${label}`} disabled={switchDisabled} />
        )}
        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={open}
          title={open ? "Collapse" : "Expand"}
          aria-label={`${open ? "Collapse" : "Expand"} ${label}`}
          className={ICON_BUTTON}
        >
          <ChevronDown size={11} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </header>
      {open && <div className={blocked ? "opacity-70" : ""}>{children}</div>}
    </section>
  );
}
