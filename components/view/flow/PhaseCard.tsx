import type { ReactNode } from "react";
import { Ban, Check, ChevronDown, Circle, Loader2, X } from "lucide-react";
import type { CardStatus } from "@/lib/flow/status";
import { ICON_BUTTON, TOUCH_TARGET } from "@/utils/buttons";
import Switch from "@/components/ui/inputs/Switch";
import { CAPS_LABEL } from "@/utils/labels";

const STATUS: Record<CardStatus, { icon: ReactNode; label: string }> = {
  idle: { icon: <Circle size={12} className="text-muted" />, label: "Not run yet" },
  running: { icon: <Loader2 size={12} className="animate-spin text-accent" />, label: "Running" },
  done: { icon: <Check size={12} className="text-accent" />, label: "Done" },
  error: { icon: <X size={12} className="text-danger" />, label: "Failed" },
  blocked: { icon: <Ban size={12} className="text-muted" />, label: "Blocked" },
};

interface PhaseCardProps {
  index: number;
  label: string;
  status: CardStatus;
  /** Its result is from before the latest change to the selection. */
  outdated?: boolean;
  open: boolean;
  onToggleOpen: () => void;
  /** Present only for phases the user can block. */
  onToggleEnabled?: () => void;
  /** Locks the switch while a generation is running. */
  switchDisabled?: boolean;
  /** The copy button, where the phase has something to copy. */
  action?: ReactNode;
  children: ReactNode;
}

/** One step of the flow: status, number, name and switch, with the copy button and collapse arrow at the far right. */
export default function PhaseCard({
  index,
  label,
  status,
  outdated,
  open,
  onToggleOpen,
  onToggleEnabled,
  switchDisabled,
  action,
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
      <header className="flex min-h-6 items-center gap-2">
        <span role="img" title={statusLabel} aria-label={statusLabel} className="flex h-6 w-4 shrink-0 items-center justify-center">
          {icon}
        </span>
        <span className="font-mono text-[9px] text-muted">{String(index).padStart(2, "0")}</span>
        <h3
          className={`min-w-0 truncate ${CAPS_LABEL} ${blocked ? "text-muted" : "text-foreground/90"}`}
        >
          {label}
        </h3>
        {onToggleEnabled && (
          <Switch checked={!blocked} onChange={onToggleEnabled} label={blocked ? `Enable ${label}` : `Block ${label}`} disabled={switchDisabled} />
        )}
        {outdated && (
          <span title="Made before your latest changes" className="shrink-0 font-mono text-[9px] text-muted">
            old
          </span>
        )}
        {/* Pushes the card's buttons to the far right. */}
        <span className="ml-auto flex shrink-0">{action}</span>
        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={open}
          title={open ? "Collapse" : "Expand"}
          aria-label={`${open ? "Collapse" : "Expand"} ${label}`}
          className={`${ICON_BUTTON} ${TOUCH_TARGET}`}
        >
          <ChevronDown size={11} className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </header>
      {open && <div className={blocked ? "opacity-70" : ""}>{children}</div>}
    </section>
  );
}
