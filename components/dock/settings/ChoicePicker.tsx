import type { LucideIcon } from "lucide-react";
import { moveRadio } from "@/components/controls/ChoiceGroup";
import type { Choice } from "@/types/choice";
import { CAPS_LABEL } from "@/utils/labels";

interface ChoicePickerProps<Id extends string> {
  icon: LucideIcon;
  label: string;
  /** With hints, the buttons get their own row and the chosen one's hint sits beside the label. */
  options: readonly (Choice<Id> & { hint?: string })[];
  value: Id;
  onChange: (value: Id) => void;
}

/** One option out of a few; arrows move the choice, like the framing and ratio buttons. */
export default function ChoicePicker<Id extends string>({ icon: Icon, label, options, value, onChange }: ChoicePickerProps<Id>) {
  const hint = options.find((option) => option.id === value)?.hint;
  return (
    <div className={`space-y-2.5 ${hint ? "" : "sm:flex sm:items-center sm:justify-between sm:gap-3 sm:space-y-0"}`}>
      <div className="flex min-w-0 items-center justify-between gap-3">
        <div className={`flex shrink-0 items-center gap-2 whitespace-nowrap pl-1 ${CAPS_LABEL} text-muted`}>
          <Icon size={12} />
          {label}
        </div>
        {hint && <span className="pr-1 text-right text-[10px] text-muted">{hint}</span>}
      </div>
      <div
        role="radiogroup"
        aria-label={label}
        onKeyDown={moveRadio}
        className={`grid gap-2 ${hint ? "grid-cols-3" : "grid-cols-2 sm:shrink-0"}`}
      >
        {options.map((option) => {
          const isActive = value === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(option.id)}
              className={`rounded-xl border py-2 text-[11px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 ${hint ? "" : "sm:w-24"} ${
                isActive
                  ? "border-accent/30 bg-accent/5 text-accent"
                  : "border-border text-muted hover:border-accent/30 hover:bg-accent/5 hover:text-accent"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
