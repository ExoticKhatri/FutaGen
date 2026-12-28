import { Lock, LockOpen } from "lucide-react";
import { moveRadio } from "@/components/controls/ChoiceGroup";
import { ICON_BUTTON, lockTitle, TOUCH_TARGET } from "@/utils/buttons";
import { CAPS_LABEL } from "@/utils/labels";
import { FIELDS, picked, type FieldId, type Look } from "./fields";

interface SwatchPickerProps {
  field: FieldId;
  look: Look;
  onChange: (field: FieldId, value: string) => void;
  disabled: boolean;
  locked: boolean;
  /** Supplying this adds a lock (reroll skips locked fields). */
  onToggleLock?: () => void;
}

/** One colour out of a few, as a row of swatches. Arrow keys move the choice. */
export default function SwatchPicker({ field, look, onChange, disabled, locked, onToggleLock }: SwatchPickerProps) {
  const { label, options } = FIELDS[field];
  const current = picked(look, field);
  return (
    <div className="space-y-2">
      <div className="flex min-h-6 items-center gap-2 px-1">
        <span className={`${CAPS_LABEL} mr-auto ${locked ? "text-accent/70" : "text-muted"}`}>{label}</span>
        <span className="font-mono text-[11px] text-foreground/90">{current.label}</span>
        {onToggleLock && (
          <button
            type="button"
            onClick={onToggleLock}
            disabled={disabled}
            aria-pressed={locked}
            aria-label={`${locked ? "Unlock" : "Lock"} ${label}`}
            title={lockTitle(locked)}
            className={`${ICON_BUTTON} ${TOUCH_TARGET} ${locked ? "border-accent/20 bg-accent/10 text-accent" : ""}`}
          >
            {locked ? <Lock size={11} /> : <LockOpen size={11} />}
          </button>
        )}
      </div>
      <div role="radiogroup" aria-label={label} onKeyDown={moveRadio} className="flex gap-1.5 px-0.5">
        {options.map((option) => {
          const active = option.id === current.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={option.label}
              title={option.label}
              tabIndex={active ? 0 : -1}
              disabled={disabled}
              onClick={() => onChange(field, option.id)}
              style={{ backgroundColor: "swatch" in option ? option.swatch : undefined }}
              className={`h-8 min-w-0 flex-1 rounded-lg border outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-accent/60 disabled:cursor-not-allowed disabled:opacity-40 ${
                active ? "border-background ring-2 ring-accent" : "border-border hover:ring-1 hover:ring-accent/40"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
