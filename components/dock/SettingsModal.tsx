"use client";

import { useState } from "react";
import { Check, Eye, EyeOff, ImageIcon, Images, KeyRound, Sparkles, X } from "lucide-react";
import { AiProvider, MAX_IMAGE_COUNT, MIN_IMAGE_COUNT } from "@/lib/settings/appSettings";
import { AppSettings } from "@/hooks/useAppSettings";
import { EnvKeyAvailability } from "@/actions/check_env_keys";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (settings: AppSettings) => void | Promise<void>;
  envKeys: EnvKeyAvailability;
}

function ProviderPicker({
  icon: Icon,
  label,
  value,
  onChange,
}: {
  icon: typeof Sparkles;
  label: string;
  value: AiProvider;
  onChange: (value: AiProvider) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-muted">
        <Icon size={12} />
        <span className="text-[9px] font-bold uppercase tracking-[0.2em]">{label}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {(["openai", "gemini"] as const).map((provider) => {
          const isActive = value === provider;
          return (
            <button
              key={provider}
              type="button"
              onClick={() => onChange(provider)}
              className={`rounded-sm border px-3 py-2 text-[10px] font-bold uppercase tracking-[0.15em] transition-colors ${
                isActive
                  ? "border-accent/40 bg-accent/5 text-accent"
                  : "border-border bg-surface-raised text-muted hover:text-foreground/70"
              }`}
            >
              {provider === "openai" ? "OpenAI (GPT)" : "Gemini"}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ImageCountSlider({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-muted">
        <div className="flex items-center gap-2">
          <Images size={12} />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em]">Number Of Images</span>
        </div>
        <span className="text-[11px] font-mono text-accent">{value}</span>
      </div>
      <input
        type="range"
        min={MIN_IMAGE_COUNT}
        max={MAX_IMAGE_COUNT}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-accent"
      />
    </div>
  );
}

function ApiKeyField({
  label,
  value,
  onChange,
  placeholder,
  envConfigured,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  envConfigured: boolean;
}) {
  const [showKey, setShowKey] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-muted">
        <div className="flex items-center gap-2">
          <KeyRound size={12} />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em]">{label}</span>
        </div>
        {envConfigured && !value && (
          <span className="text-[9px] font-mono text-muted/70">using server env key</span>
        )}
      </div>
      <div className="flex items-center gap-2 rounded-sm border border-border bg-surface-raised focus-within:border-accent/50 px-3">
        <input
          type={showKey ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={envConfigured ? "env key configured — leave blank to use it" : placeholder}
          spellCheck={false}
          className="flex-1 bg-transparent py-2.5 text-[11px] font-mono text-foreground/80 outline-none placeholder:text-muted"
        />
        <button type="button" onClick={() => setShowKey((s) => !s)} className="text-muted hover:text-foreground/60 transition-colors">
          {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      </div>
    </div>
  );
}

export default function SettingsModal({ open, onClose, settings, onSave, envKeys }: SettingsModalProps) {
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [saved, setSaved] = useState(false);

  // Resync the draft from the latest settings right when the modal opens —
  // adjusting state during render (React's recommended pattern, state-only so
  // it stays React Compiler-safe) instead of an effect avoids the extra
  // render/commit a useEffect-based reset would cause.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setDraft(settings);
      setSaved(false);
    }
  }

  if (!open) return null;

  const handleSave = async () => {
    await onSave({
      ...draft,
      openaiKey: draft.openaiKey.trim(),
      geminiKey: draft.geminiKey.trim(),
    });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-border bg-surface p-6 space-y-7 shadow-2xl custom-scrollbar max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.25em] text-foreground/80">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-sm text-muted hover:text-foreground/80 hover:bg-surface-raised transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <ApiKeyField
          label="OpenAI API Key"
          value={draft.openaiKey}
          onChange={(value) => setDraft((d) => ({ ...d, openaiKey: value }))}
          placeholder="sk-..."
          envConfigured={envKeys.openai}
        />

        <ApiKeyField
          label="Gemini API Key"
          value={draft.geminiKey}
          onChange={(value) => setDraft((d) => ({ ...d, geminiKey: value }))}
          placeholder="AIza..."
          envConfigured={envKeys.gemini}
        />

        <ImageCountSlider
          value={draft.imageCount}
          onChange={(value) => setDraft((d) => ({ ...d, imageCount: value }))}
        />

        <ProviderPicker
          icon={Sparkles}
          label="Prompt Generation Model"
          value={draft.promptProvider}
          onChange={(value) => setDraft((d) => ({ ...d, promptProvider: value }))}
        />

        <ProviderPicker
          icon={ImageIcon}
          label="Image Generation Model"
          value={draft.imageProvider}
          onChange={(value) => setDraft((d) => ({ ...d, imageProvider: value }))}
        />

        <div className="flex items-center justify-between">
          <p className="text-[9px] text-muted">Keys are encrypted before they&apos;re saved to this browser.</p>
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] rounded-sm border border-accent/10 text-accent/80 hover:bg-accent hover:text-accent-foreground transition-all"
          >
            {saved ? <Check size={12} /> : null}
            {saved ? "Saved" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
