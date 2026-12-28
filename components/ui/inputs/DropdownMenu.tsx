import { useRef, type KeyboardEvent, type Ref } from "react";
import { Check } from "lucide-react";
import type { DropdownOption } from "./Dropdown";

const TYPEAHEAD_RESET_MS = 700;

interface DropdownMenuProps<T extends string> {
  ref: Ref<HTMLDivElement>;
  id: string;
  /** What is being chosen, for screen readers. */
  name: string;
  value: string;
  options: readonly DropdownOption<T>[];
  showHints: boolean;
  onPick: (value: T) => void;
  onTabAway: () => void;
}

/** The open list of a Dropdown: arrows, Home, End and typing move between options. */
export default function DropdownMenu<T extends string>({ ref, id, name, value, options, showHints, onPick, onTabAway }: DropdownMenuProps<T>) {
  const typed = useRef({ text: "", at: 0 });

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="option"]')];
    const at = all.indexOf(document.activeElement as HTMLElement);
    const jump: Record<string, number> = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 };
    if (e.key in jump) {
      e.preventDefault();
      all[(jump[e.key] + all.length) % all.length]?.focus();
    } else if (e.key === "Tab") {
      onTabAway();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== " ") {
      // Type-ahead: letters typed in quick succession jump to the first option with a word starting that way.
      const now = Date.now();
      typed.current = { text: (now - typed.current.at > TYPEAHEAD_RESET_MS ? "" : typed.current.text) + e.key.toLowerCase(), at: now };
      const word = new RegExp(`(^|[\\s—-])${typed.current.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`);
      const ordered = [...all.slice(at + 1), ...all.slice(0, at + 1)];
      ordered.find((el) => word.test(el.dataset.label ?? ""))?.focus();
    }
  };

  return (
    <div
      ref={ref}
      id={id}
      role="listbox"
      aria-label={name}
      onKeyDown={handleKeyDown}
      className={`absolute top-full z-50 mt-2 max-h-[min(26rem,60dvh)] gap-0.5 overflow-y-auto rounded-xl border border-border bg-surface p-1.5 shadow-2xl shadow-black/60 ${
        showHints ? "inset-x-0 grid grid-cols-1 md:grid-cols-2" : "left-0 min-w-full w-max max-w-[min(22rem,calc(100vw-2rem))] space-y-0.5"
      }`}
    >
      {options.map((option, i) => {
        const selected = option.value === value;
        const hintId = `${id}-hint-${i}`;
        return (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={selected}
            aria-label={showHints ? option.label : undefined}
            aria-describedby={showHints && option.hint ? hintId : undefined}
            data-label={option.label.toLowerCase()}
            tabIndex={-1}
            onClick={() => onPick(option.value)}
            className={`flex w-full items-start gap-2.5 rounded-lg border px-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 ${showHints ? "py-2" : "py-1.5"} ${
              selected
                ? "border-accent/30 bg-accent/5 text-accent"
                : "border-transparent text-foreground/80 hover:border-accent/30 hover:bg-accent/5 hover:text-accent"
            }`}
          >
            <span className="min-w-0 flex-1">
              <span className={`block font-mono text-[10px] tracking-wide ${showHints ? "font-bold" : ""}`}>{option.label}</span>
              {showHints && option.hint && (
                <span id={hintId} className="mt-0.5 block text-[10px] leading-snug text-muted">
                  {option.hint}
                </span>
              )}
            </span>
            {selected && <Check size={11} className="mt-0.5 shrink-0" />}
          </button>
        );
      })}
    </div>
  );
}
