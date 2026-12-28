"use client";

import { memo, useId, type KeyboardEvent, type ReactNode } from "react";
import Section from "@/components/ui/layout/Section";

interface ChoiceGroupProps {
  icon: ReactNode;
  title: ReactNode;
  disabled: boolean;
  children: ReactNode;
}

const NEXT_KEYS = new Set(["ArrowRight", "ArrowDown"]);
const PREV_KEYS = new Set(["ArrowLeft", "ArrowUp"]);

/** Key handler for a radiogroup: arrows move to and pick the neighbouring radio, like native radios. */
export function moveRadio(e: KeyboardEvent<HTMLDivElement>) {
  const step = NEXT_KEYS.has(e.key) ? 1 : PREV_KEYS.has(e.key) ? -1 : 0;
  if (step === 0) return;
  const radios = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)')];
  const current = radios.indexOf(document.activeElement as HTMLButtonElement);
  if (current === -1) return;
  e.preventDefault();
  const next = radios[(current + step + radios.length) % radios.length];
  next.focus();
  next.click();
}

/**
 * A titled single-choice group: a row of buttons on phones, a 2x2 grid from md. It spans two rows of
 * the controls row's grid via subgrid, so its title and buttons line up with the seed box's without
 * any height maths. Arrow keys move the choice, like a native radio group.
 */
export function ChoiceGroup({ icon, title, disabled, children }: ChoiceGroupProps) {
  const titleId = useId();
  return (
    <Section
      icon={icon}
      title={title}
      titleId={titleId}
      dimmed={disabled}
      aligned
    >
      <div
        role="radiogroup"
        aria-labelledby={titleId}
        onKeyDown={moveRadio}
        className="flex items-center gap-2 md:grid md:min-h-0 md:grid-cols-2 md:grid-rows-2 md:items-stretch"
      >
        {children}
      </div>
    </Section>
  );
}

interface ChoiceButtonProps {
  /** Handed back to `onSelect`, so one stable handler serves every button in the group. */
  value: string;
  active: boolean;
  disabled: boolean;
  label: string;
  onSelect: (value: string) => void;
  children: ReactNode;
}

export const ChoiceButton = memo(function ChoiceButton({
  value,
  active,
  disabled,
  label,
  onSelect,
  children,
}: ChoiceButtonProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      tabIndex={active ? 0 : -1}
      disabled={disabled}
      onClick={() => onSelect(value)}
      title={label}
      aria-label={label}
      className={`relative flex flex-1 items-center justify-center rounded-xl border py-2.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 md:py-0 disabled:cursor-not-allowed disabled:opacity-30 ${
        active
          ? "border-accent/30 bg-accent/5 text-accent"
          : "border-border bg-surface-raised/60 text-muted hover:border-accent/30 hover:bg-accent/5 hover:text-accent"
      }`}
    >
      {children}
    </button>
  );
});
