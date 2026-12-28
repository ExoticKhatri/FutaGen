"use client";

import { memo, useId, useLayoutEffect, useReducer, useRef, type ChangeEvent, type ClipboardEvent } from "react";
import { Hash, RefreshCcw } from "lucide-react";
import { ICON_BUTTON, TOUCH_TARGET } from "@/utils/buttons";
import Section from "@/components/ui/layout/Section";
import { normalizeSeed, normalizedCaret } from "@/lib/seed/normalize";
import CopyButton from "@/components/ui/inputs/CopyButton";

interface SeedEditorProps {
  value: string;
  onChange: (seed: string) => void;
  /** The seed's full length (version char + characters × unit length). */
  maxLength: number;
  onReroll: () => void;
  /** Locks editing and rerolling (e.g. while generating); the seed stays selectable and copyable. */
  disabled?: boolean;
}

const BUTTON = `${ICON_BUTTON} ${TOUCH_TARGET}`;

/** The seed as editable text, with copy and reroll buttons. Fully controlled — the seed lives in useCharacterSeed. */
export default memo(function SeedEditor({ value, onChange, maxLength, onReroll, disabled = false }: SeedEditorProps) {
  const countId = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  // Where the caret should sit after the next render. React resets a controlled field's caret to the
  // end whenever the text it shows differs from what was typed, so the caret is put back by hand.
  const pendingCaret = useRef<number | null>(null);
  const [, rerender] = useReducer((n: number) => n + 1, 0);

  useLayoutEffect(() => {
    if (pendingCaret.current === null) return;
    field.current?.setSelectionRange(pendingCaret.current, pendingCaret.current);
    pendingCaret.current = null;
  });

  const commit = (next: string, caret: number) => {
    pendingCaret.current = caret;
    onChange(next);
    rerender(); // also runs when `next` equals the current seed, so a rejected keystroke can't move the caret
  };

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const { value: raw, selectionStart } = e.target;
    commit(normalizeSeed(raw, maxLength), normalizedCaret(raw, selectionStart, maxLength));
  };

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const { selectionStart, selectionEnd } = e.currentTarget;
    const pasted = normalizeSeed(e.clipboardData.getData("text"), maxLength);
    e.preventDefault();
    if (disabled) return;
    const next = normalizeSeed(value.slice(0, selectionStart) + pasted + value.slice(selectionEnd), maxLength);
    commit(next, Math.min(selectionStart + pasted.length, next.length));
  };

  const incomplete = value.length > 0 && value.length < maxLength;

  return (
    <Section icon={<Hash size={12} />} title="Seed" dimmed={disabled} aligned>
      <div
        className={`relative overflow-hidden rounded-xl border border-border bg-surface-raised/60 transition-colors focus-within:border-accent/40 ${
          disabled ? "opacity-60" : ""
        }`}
      >
        <textarea
          ref={field}
          value={value}
          onChange={handleChange}
          onPaste={handlePaste}
          readOnly={disabled}
          aria-label="Seed"
          aria-describedby={countId}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          placeholder={disabled ? "Locked while generating" : "Enter a seed"}
          className="h-22 w-full resize-none bg-transparent p-3 pb-10 font-mono text-[12px] leading-relaxed text-foreground/90 outline-none placeholder:text-muted read-only:cursor-default md:h-full md:min-h-26 md:text-[11px] xl:min-h-22 xl:text-[12px]"
        />

        <span
          id={countId}
          className={`pointer-events-none absolute bottom-3 left-3 font-mono text-[10px] ${incomplete ? "text-danger/80" : "text-muted"}`}
        >
          <span aria-hidden="true">
            {value.length}/{maxLength}
          </span>
          <span className="sr-only">
            {value.length} of {maxLength} characters
          </span>
        </span>

        <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1.5">
          <CopyButton text={value} label="Copy seed" />
          <button
            type="button"
            onClick={onReroll}
            disabled={disabled}
            title={disabled ? "Locked while generating" : "Randomize"}
            aria-label="Randomize seed"
            className={`group ${BUTTON}`}
          >
            <RefreshCcw size={11} className="transition-transform duration-500 group-enabled:group-hover:rotate-180" />
          </button>
        </div>
      </div>
    </Section>
  );
});
