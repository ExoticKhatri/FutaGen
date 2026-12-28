import { TOUCH_AREA } from "@/utils/buttons";

interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}

/** A small on/off switch in the app's accent language. */
export default function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative ${TOUCH_AREA} h-4 w-7 shrink-0 rounded-full border outline-hidden transition-colors focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-40 ${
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
