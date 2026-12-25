import type { ReactNode } from "react";

/**
 * The view panel's building blocks. They reuse the body controls' visual language
 * (rounded-xl surfaces, muted micro-labels, mono values, small bordered icon buttons),
 * so every panel in the app reads as one system.
 */

const LABEL = "text-[9px] font-bold uppercase tracking-[0.2em]";

type Tone = "default" | "danger";

const BLOCK_TONE: Record<Tone, { box: string; label: string }> = {
  default: { box: "border-border bg-surface-raised/60", label: "text-muted" },
  danger: { box: "border-danger/30 bg-danger/5", label: "text-danger/80" },
};

interface BlockProps {
  /** Omit when the surrounding title already names the block. */
  label?: string;
  /** Mono value on the right of the header. */
  value?: string;
  /** Small control on the right of the header (e.g. a copy button). */
  action?: ReactNode;
  tone?: Tone;
  children?: ReactNode;
}

export function Block({ label, value, action, tone = "default", children }: BlockProps) {
  const styles = BLOCK_TONE[tone];
  return (
    <div className={`space-y-2.5 rounded-xl border p-3 ${styles.box}`}>
      {(label || value || action) && (
        <div className="flex min-h-6 items-center justify-between gap-2 pl-1">
          <span className={`${LABEL} ${styles.label}`}>{label}</span>
          <div className="flex min-w-0 items-center gap-2">
            {value && <span className="truncate font-mono text-[11px] text-foreground/90">{value}</span>}
            {action}
          </div>
        </div>
      )}
      {children}
    </div>
  );
}

/** Label / value rows — one line each, so a long selection stays short. */
export function Rows({ items }: { items: readonly (readonly [label: string, value: string])[] }) {
  return (
    <dl className="space-y-1.5 px-1">
      {items.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-2">
          <dt className="truncate text-[9px] font-bold uppercase tracking-[0.15em] text-muted">{label}</dt>
          <dd className="break-words font-mono text-[11px] text-foreground/90">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Icon + caps title, same as the "Body" and "Trait configuration" headings. */
export function SectionTitle({ icon, children, aside }: { icon: ReactNode; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex min-h-6 items-center justify-between gap-2 px-1">
      <div className="flex items-center gap-2 text-accent">
        {icon}
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">{children}</h2>
      </div>
      {aside}
    </div>
  );
}

/** An icon with no box around it — for rows where a bordered button would be noise. */
export const ICON_GHOST =
  "flex h-6 w-6 shrink-0 items-center justify-center text-muted transition-colors hover:text-accent disabled:cursor-not-allowed disabled:opacity-30";

// Full class names (not built from parts) so Tailwind can see them.
const FADE_LAYERS = ["h-8 backdrop-blur-[1px]", "h-6 backdrop-blur-[2px]", "h-3 backdrop-blur-[4px]"] as const;

/** Height of the faded zone — scroll content keeps this much padding so it starts clear of the blur. */
export const FADE_PADDING = "pt-8 pb-8";

function EdgeFade({ edge }: { edge: "top" | "bottom" }) {
  const top = edge === "top";
  // The blur is strongest at the very edge and fades out toward the content.
  const mask = `linear-gradient(to ${top ? "bottom" : "top"}, #000 0%, transparent 100%)`;
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 h-8 ${top ? "top-0" : "bottom-0"}`}>
      {FADE_LAYERS.map((layer) => (
        <div
          key={layer}
          className={`absolute inset-x-0 ${top ? "top-0" : "bottom-0"} ${layer}`}
          style={{ maskImage: mask, WebkitMaskImage: mask }}
        />
      ))}
      <div
        className={`absolute inset-x-0 h-6 from-surface to-transparent ${top ? "top-0 bg-gradient-to-b" : "bottom-0 bg-gradient-to-t"}`}
      />
    </div>
  );
}

/**
 * Gradual blur along the top and bottom edges of a scroll area: three blurred layers of growing strength
 * and shrinking height, each faded out with a mask, so content dissolves instead of being cut off.
 * Sits over the scroller and lets clicks through; pair the scroller with FADE_PADDING so the first and
 * last rows rest outside the blur and only enter it while scrolling.
 */
export function EdgeFades() {
  return (
    <>
      <EdgeFade edge="top" />
      <EdgeFade edge="bottom" />
    </>
  );
}

export const ICON_BUTTON =
  "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border text-muted transition-colors hover:border-accent/30 hover:bg-accent/5 hover:text-accent disabled:cursor-not-allowed disabled:opacity-30";

/** The text-button counterpart of ICON_BUTTON, for actions that need a word. */
export const TEXT_BUTTON =
  "flex items-center justify-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-muted transition-colors hover:border-accent/30 hover:bg-accent/5 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40";

export const DANGER_TEXT_BUTTON =
  "flex items-center justify-center gap-1.5 rounded-md border border-danger/30 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-danger/90 transition-colors hover:bg-danger hover:text-white disabled:cursor-not-allowed disabled:opacity-50";

/** Dashed placeholder used for every empty state. */
export function Empty({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center rounded-xl border border-dashed border-border bg-surface-raised/40">
      <div className="flex flex-col items-center gap-2 text-muted">
        {icon}
        <span className="text-[9px] font-bold uppercase tracking-[0.2em]">{children}</span>
      </div>
    </div>
  );
}

export interface IconOption<T extends string> {
  id: T;
  label: string;
  icon: ReactNode;
  /** Small dot for something that needs attention in a view you are not looking at. */
  badge?: boolean;
}

/** A pill of icon buttons that switches between views; the title attribute names each one. */
export function IconPill<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly IconOption<T>[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="tablist" className="flex items-center gap-0.5 rounded-full border border-border bg-surface-raised/60 p-0.5">
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={option.label}
            title={option.label}
            onClick={() => onChange(option.id)}
            className={`relative flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
              active ? "bg-accent/10 text-accent" : "text-muted hover:text-foreground"
            }`}
          >
            {option.icon}
            {option.badge && !active && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-danger" />}
          </button>
        );
      })}
    </div>
  );
}

/** A small on/off switch in the app's accent language. */
export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-4 w-7 shrink-0 rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        checked ? "border-accent/40 bg-accent/20" : "border-border bg-surface-raised"
      }`}
    >
      <span
        className={`absolute left-0 top-0.5 h-2.5 w-2.5 rounded-full transition-transform ${
          checked ? "translate-x-3.5 bg-accent" : "translate-x-0.5 bg-muted"
        }`}
      />
    </button>
  );
}
