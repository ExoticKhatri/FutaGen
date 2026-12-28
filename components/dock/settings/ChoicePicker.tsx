import type { Sparkles } from "lucide-react";
import { moveRadio } from "@/components/controls/ChoiceGroup";
import { AI_PROVIDERS, PROVIDERS, type AiProvider } from "@/lib/settings/providers";
import { CAPS_LABEL } from "@/utils/labels";

interface ProviderPickerProps {
  icon: typeof Sparkles;
  label: string;
  value: AiProvider;
  onChange: (value: AiProvider) => void;
}

/** One provider out of the list; arrows move the choice, like the framing and ratio buttons. */
export default function ProviderPicker({ icon: Icon, label, value, onChange }: ProviderPickerProps) {
  return (
    <div className="space-y-2.5 sm:flex sm:items-center sm:justify-between sm:gap-3 sm:space-y-0">
      <div className={`flex shrink-0 items-center gap-2 whitespace-nowrap pl-1 ${CAPS_LABEL} text-muted`}>
        <Icon size={12} />
        {label}
      </div>
      <div role="radiogroup" aria-label={label} onKeyDown={moveRadio} className="grid grid-cols-2 gap-2 sm:shrink-0">
        {AI_PROVIDERS.map((provider) => {
          const isActive = value === provider;
          return (
            <button
              key={provider}
              type="button"
              role="radio"
              aria-checked={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(provider)}
              className={`rounded-xl border py-2 text-[11px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/40 sm:w-24 ${
                isActive
                  ? "border-accent/30 bg-accent/5 text-accent"
                  : "border-border text-muted hover:border-accent/30 hover:bg-accent/5 hover:text-accent"
              }`}
            >
              {PROVIDERS[provider].name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
