import {
  ChevronDown,
  Copy,
  Dices,
  Focus,
  Fullscreen,
  Image as ImageIcon,
  ImageOff,
  ListChecks,
  Lock,
  LockOpen,
  RefreshCcw,
  Scan,
  Settings,
  Sliders,
  Sparkles,
  Wand2,
  ZoomIn,
} from "lucide-react";

/**
 * VISUAL CONCEPT ONLY — nothing on this page is wired to real state, seed
 * logic, or AI calls. v8 — restores the real app's big seed textarea look
 * (just more rounded), and redesigns the trait rows as a split button with
 * a lock toggle so individual traits can later be pinned through a reroll.
 */

const TRAITS = [
  { label: "BODY", value: "001 — ATHLETIC", locked: true },
  { label: "HAIR", value: "00L — SPACE BUNS", locked: false },
  { label: "HORNS", value: "00H — RIDGED HORNS", locked: false },
  { label: "OUTFIT", value: "001 — LINGERIE", locked: false },
  { label: "POSE", value: "00L — TWIRLING", locked: false },
  { label: "SKIN", value: "005 — DARK", locked: false },
];

const SPECIALS = [
  { label: "SPECIAL_01", value: "004 — HALO", locked: false, empty: false },
  { label: "SPECIAL_02", value: "00 — NONE_SELECTED", locked: false, empty: true },
];

const COMPOSITIONS = [
  { icon: Fullscreen, active: true },
  { icon: Scan, active: false },
  { icon: ZoomIn, active: false },
  { icon: Focus, active: false },
];

export default function DesignConceptPage() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background p-6 text-foreground antialiased">
      <main className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
        {/* ============ CONTROLS ============ */}
        <section className="flex min-h-0 flex-col gap-5 overflow-y-auto pr-1">
          {/* Seed — back to the big textarea-style block, just noticeably
              more rounded than the current app's version. Counter + copy
              stay in a slim header row; reroll stays docked inside the box,
              bottom-right, the way it already works today. */}
          <div className="relative shrink-0 overflow-hidden rounded-[28px] border border-border bg-surface">
            <div className="flex items-center justify-between px-5 pt-4">
              <span className="font-mono text-[10px] text-muted">25/25</span>
              <button className="text-muted transition-colors hover:text-accent">
                <Copy size={13} />
              </button>
            </div>
            <p className="break-all px-5 pb-16 pt-3 font-mono text-[18px] leading-relaxed tracking-wide text-accent">
              hd1jz42lbtkvtdsls5p24s257
            </p>
            <button className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-2xl border border-accent/10 bg-accent/5 text-accent transition-all hover:bg-accent hover:text-accent-foreground">
              <RefreshCcw size={15} />
            </button>
          </div>

          {/* View composition — bigger, calmer touch targets; active state
              reads clearly without needing a label under every icon. */}
          <div className="shrink-0">
            <div className="mb-3 flex items-center gap-2 text-muted">
              <Sliders size={12} className="text-accent" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/70">Composition</span>
            </div>
            <div className="flex gap-2">
              {COMPOSITIONS.map(({ icon: Icon, active }, i) => (
                <button
                  key={i}
                  className={`flex flex-1 items-center justify-center rounded-xl border py-3.5 transition-all ${
                    active
                      ? "border-accent/40 bg-accent/10 text-accent shadow-[0_0_20px_var(--accent-glow)]"
                      : "border-border bg-surface text-muted hover:border-accent/20 hover:text-foreground/70"
                  }`}
                >
                  <Icon size={17} />
                </button>
              ))}
            </div>
          </div>

          {/* Trait configuration — each field is a split button now: the main
              area opens the dropdown, and a separate lock segment (divided
              by a hairline so it can't be hit by accident) pins that trait
              so a reroll leaves it untouched. Locked = filled accent lock,
              filled accent-tinted row; unlocked = plain open-lock ghost. */}
          <div className="min-h-0 flex-1">
            <div className="mb-3 flex items-center gap-2 text-muted">
              <ListChecks size={12} className="text-accent" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/70">Traits</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {TRAITS.map(({ label, value, locked }) => (
                <div
                  key={label}
                  className={`flex items-stretch overflow-hidden rounded-2xl border transition-colors ${
                    locked ? "border-accent/25 bg-accent/5" : "border-border bg-surface hover:border-accent/20"
                  }`}
                >
                  <button className="flex flex-1 items-center justify-between gap-2 px-4 py-3 text-left">
                    <div className="flex flex-col gap-1">
                      <span className={`text-[9px] font-bold uppercase tracking-[0.2em] ${locked ? "text-accent/70" : "text-muted"}`}>
                        {label}
                      </span>
                      <span className="font-mono text-[11px] text-foreground/85">{value}</span>
                    </div>
                    <ChevronDown size={13} className={`shrink-0 ${locked ? "text-accent/40" : "text-muted"}`} />
                  </button>
                  <button
                    title={locked ? "Unlock trait" : "Lock trait"}
                    className={`flex w-10 shrink-0 items-center justify-center border-l transition-colors ${
                      locked
                        ? "border-accent/20 bg-accent/10 text-accent"
                        : "border-border text-muted hover:bg-accent/5 hover:text-accent"
                    }`}
                  >
                    {locked ? <Lock size={13} /> : <LockOpen size={13} />}
                  </button>
                </div>
              ))}

              {SPECIALS.map(({ label, value, locked, empty }) => (
                <div
                  key={label}
                  className={`flex items-stretch overflow-hidden rounded-2xl border transition-colors ${
                    empty ? "border-border bg-surface" : "border-accent/20 bg-accent/5"
                  }`}
                >
                  <button className="flex flex-1 items-center justify-between gap-2 px-4 py-3 text-left">
                    <div className="flex flex-col gap-1">
                      <span className={`text-[9px] font-bold uppercase tracking-[0.2em] ${empty ? "text-muted" : "text-accent/70"}`}>
                        {label}
                      </span>
                      <span className={`font-mono text-[11px] ${empty ? "text-muted" : "text-foreground/85"}`}>{value}</span>
                    </div>
                    <ChevronDown size={13} className={`shrink-0 ${empty ? "text-muted" : "text-accent/40"}`} />
                  </button>
                  <button
                    disabled={empty}
                    title={empty ? "Nothing to lock" : locked ? "Unlock trait" : "Lock trait"}
                    className={`flex w-10 shrink-0 items-center justify-center border-l transition-colors ${
                      empty
                        ? "border-border text-muted/30"
                        : "border-accent/20 text-muted hover:bg-accent/10 hover:text-accent"
                    }`}
                  >
                    <LockOpen size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============ OUTPUT / VIEW ============ */}
        <section className="flex min-h-0 flex-col gap-3">
          {/* Tabs — plain floating pills instead of the attached "folder tab"
              shape, so there's no panel-corner to square/round depending on
              which tab is active. */}
          <div className="flex shrink-0 justify-end gap-2">
            <button className="rounded-full border border-border bg-surface px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted transition-colors hover:text-foreground/70">
              Traits &amp; Prompt
            </button>
            <button className="flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
              <ImageIcon size={12} />
              Output
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-border bg-surface p-6">
            {/* Per-tab action — a quieter secondary button now that Generate
                also lives in the dock below as the one persistent primary
                action; having two loud "Generate" buttons on screen at once
                was the single most confusing thing about the current layout. */}
            <button className="mb-5 flex shrink-0 items-center justify-center gap-2 self-center rounded-full border border-accent/20 px-5 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-accent/80 transition-colors hover:border-accent/40 hover:text-accent">
              <Sparkles size={12} />
              Generate from this prompt
            </button>

            {/* Empty state — softer, more intentional than a flat centered
                icon + caption: a dashed inset frame signals "this is where
                output will render" rather than reading as an error. */}
            <div className="flex min-h-0 flex-1 items-center justify-center rounded-xl border border-dashed border-border/80">
              <div className="flex flex-col items-center gap-3 text-muted">
                <ImageOff size={28} strokeWidth={1.25} />
                <span className="text-[10px] uppercase tracking-[0.2em]">No image generated yet</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Dock ─────────────────────────────────────────────── */}
      <div className="mt-6 flex shrink-0 justify-center">
        <div className="flex items-center gap-1 rounded-full border border-border bg-surface-raised px-2 py-2 shadow-lg">
          <button className="flex h-10 w-10 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-surface hover:text-accent">
            <Dices size={18} />
          </button>

          <div className="mx-1 h-6 w-px bg-border" />

          <button className="flex h-10 items-center gap-2 rounded-full border border-accent/30 bg-accent/5 px-5 text-[10px] font-bold uppercase tracking-[0.15em] text-accent transition-all hover:bg-accent hover:text-accent-foreground">
            <Wand2 size={16} />
            Generate
          </button>

          <div className="mx-1 h-6 w-px bg-border" />

          <button className="flex h-10 w-10 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-surface hover:text-accent">
            <Settings size={18} />
          </button>
          <button className="flex h-10 w-10 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-surface hover:text-accent">
            <Lock size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
