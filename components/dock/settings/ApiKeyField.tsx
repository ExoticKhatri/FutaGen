import { useState } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { PROVIDERS, type AiProvider } from "@/lib/settings/providers";
import { TOUCH_TARGET } from "@/utils/buttons";
import { CAPS_LABEL } from "@/utils/labels";

/** The key box's state: what was typed, and whether the saved key is marked for removal. */
export interface KeyDraft {
  typed: string;
  remove: boolean;
}

interface ApiKeyFieldProps {
  provider: AiProvider;
  draft: KeyDraft;
  onChange: (provider: AiProvider, draft: KeyDraft) => void;
  /** A key is already saved in this browser. */
  stored: boolean;
  envConfigured: boolean;
}

function describe(draft: KeyDraft, hasSavedKey: boolean, envConfigured: boolean, placeholder: string) {
  if (draft.remove) return { hint: "saved key will be removed", placeholder };
  if (hasSavedKey) return { hint: "key saved", placeholder: "type to replace key" };
  if (envConfigured) return { hint: "server key", placeholder: "blank uses the env key" };
  return { hint: null, placeholder };
}

export default function ApiKeyField({ provider, draft, onChange, stored, envConfigured }: ApiKeyFieldProps) {
  const { keyLabel, keyPlaceholder } = PROVIDERS[provider];
  const [showKey, setShowKey] = useState(false);
  const hasSavedKey = stored && !draft.remove;
  const { hint, placeholder } = describe(draft, hasSavedKey, envConfigured, keyPlaceholder);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className={`flex shrink-0 items-center gap-2 whitespace-nowrap pl-1 ${CAPS_LABEL} text-muted`}>
          <KeyRound size={12} />
          {keyLabel}
        </div>
        <div className="flex min-w-0 items-center gap-2">
          {hint && <span className="truncate font-mono text-[10px] text-muted">{hint}</span>}
          {stored && (
            <button type="button" onClick={() => onChange(provider, { typed: "", remove: !draft.remove })} className="px-1 py-1 text-[9px] font-bold uppercase tracking-[0.15em] rounded-md text-muted outline-none transition-colors enabled:hover:text-accent focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-40">
              {draft.remove ? "Undo" : "Remove"}
            </button>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-border bg-background/40 pl-3 pr-2 transition-colors focus-within:border-accent/40">
        <input
          type={showKey ? "text" : "password"}
          value={draft.typed}
          onChange={(e) => onChange(provider, { typed: e.target.value, remove: false })}
          placeholder={placeholder}
          aria-label={keyLabel}
          autoComplete="off"
          spellCheck={false}
          // These boxes hold API keys, not logins: ask password managers to leave them alone.
          data-1p-ignore
          data-lpignore="true"
          className="min-w-0 flex-1 bg-transparent py-2.5 font-mono text-[11px] text-foreground/90 outline-none placeholder:text-muted"
        />
        <button type="button" onClick={() => setShowKey((s) => !s)} aria-label={showKey ? "Hide key" : "Show key"} className={`${TOUCH_TARGET} flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted outline-none transition-colors enabled:hover:text-accent focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-40`}>
          {showKey ? <EyeOff size={13} /> : <Eye size={13} />}
        </button>
      </div>
    </div>
  );
}
