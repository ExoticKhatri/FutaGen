"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { Check, ImageIcon, LayoutGrid, Settings, Wallpaper, Sparkles, X } from "lucide-react";
import { PRIMARY_BUTTON, TOUCH_TARGET } from "@/utils/buttons";
import SectionTitle from "@/components/ui/layout/SectionTitle";
import type { KeyChanges } from "@/lib/settings/apiKeys";
import { AI_PROVIDERS, PROVIDERS, type AiProvider, type EnvKeyAvailability } from "@/lib/settings/providers";
import type { AppSettings } from "@/lib/settings/appSettings";
import { BACKGROUNDS } from "@/lib/options/background";
import { modeById, MODES } from "@/lib/options/mode";
import ApiKeyField, { type KeyDraft } from "./ApiKeyField";
import ChoicePicker from "./ChoicePicker";
import ImageCountSlider from "./ImageCountSlider";

interface SettingsModalProps {
  /** Pass a stable function: the close-after-save timer restarts if it changes. */
  onClose: () => void;
  settings: AppSettings;
  /** Which providers already have a key saved in this browser (the keys themselves are never shown). */
  storedKeys: Record<AiProvider, boolean>;
  onSave: (settings: AppSettings, keyChanges: KeyChanges) => Promise<void>;
  envKeys: EnvKeyAvailability;
}

type SaveStatus = "idle" | "saving" | "saved" | "failed";

const EMPTY_KEY_DRAFT: KeyDraft = { typed: "", remove: false };
const PROVIDER_OPTIONS = AI_PROVIDERS.map((id) => ({ id, label: PROVIDERS[id].name }));
const CLOSE_AFTER_SAVE_MS = 900;

/** What saving does to one provider's key: replace it, remove it, or leave it. */
function keyChangeOf({ typed, remove }: KeyDraft): string | null | undefined {
  if (typed.trim()) return typed.trim();
  return remove ? null : undefined;
}

const saveError = () =>
  window.isSecureContext
    ? "Couldn't save. Browser storage may be blocked or full."
    : "Couldn't save. Keys need https or localhost to be encrypted.";

/** Mounted only while open, so every opening starts from the current settings with empty key boxes. */
export default function SettingsModal({ onClose, settings, storedKeys, onSave, envKeys }: SettingsModalProps) {
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [keyDrafts, setKeyDrafts] = useState<Record<AiProvider, KeyDraft>>({
    openai: EMPTY_KEY_DRAFT,
    gemini: EMPTY_KEY_DRAFT,
  });
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  /** Whether the current press began on the backdrop, so a text selection dragged outside doesn't close. */
  const pressedOutside = useRef(false);

  const dirty =
    draft.mode !== settings.mode ||
    draft.background !== settings.background ||
    draft.promptProvider !== settings.promptProvider ||
    draft.imageProvider !== settings.imageProvider ||
    draft.imageCount !== settings.imageCount ||
    AI_PROVIDERS.some((p) => keyChangeOf(keyDrafts[p]) !== undefined);

  // A native modal dialog traps focus, closes on Escape and hands focus back when it closes.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  useEffect(() => {
    if (status !== "saved") return;
    const timer = setTimeout(onClose, CLOSE_AFTER_SAVE_MS);
    return () => clearTimeout(timer);
  }, [status, onClose]);

  const changeKey = (provider: AiProvider, next: KeyDraft) => setKeyDrafts((d) => ({ ...d, [provider]: next }));

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "saving" || status === "saved") return;
    setStatus("saving");
    try {
      await onSave(draft, { openai: keyChangeOf(keyDrafts.openai), gemini: keyChangeOf(keyDrafts.gemini) });
      setStatus("saved");
    } catch {
      setError(saveError());
      setStatus("failed");
    }
  };

  // A backdrop click discards nothing: with unsaved changes, only the close button or Escape leaves.
  const handleClick = (e: MouseEvent) => {
    if (pressedOutside.current && e.target === dialog.current && !dirty) onClose();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={onClose}
      onPointerDown={(e) => {
        pressedOutside.current = e.target === dialog.current;
      }}
      onClick={handleClick}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md animate-tab-in overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-foreground shadow-2xl shadow-black/60 backdrop:bg-background/70 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={handleSave} className="space-y-6 p-5">
        <SectionTitle
          id={titleId}
          icon={<Settings size={12} />}
          aside={
            <button type="button" onClick={onClose} aria-label="Close settings" className={`${TOUCH_TARGET} flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted outline-none transition-colors enabled:hover:text-accent focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-40`}>
              <X size={13} />
            </button>
          }
        >
          Settings
        </SectionTitle>

        <div className="space-y-3">
          <ChoicePicker
            icon={LayoutGrid}
            label="Mode"
            options={MODES}
            value={draft.mode}
            onChange={(mode) => setDraft((d) => ({ ...d, mode }))}
          />
          {modeById(draft.mode).picksBackground && (
            <ChoicePicker
              icon={Wallpaper}
              label="Background"
              options={BACKGROUNDS}
              value={draft.background}
              onChange={(background) => setDraft((d) => ({ ...d, background }))}
            />
          )}
        </div>

        {AI_PROVIDERS.map((provider) => (
          <ApiKeyField
            key={provider}
            provider={provider}
            draft={keyDrafts[provider]}
            onChange={changeKey}
            stored={storedKeys[provider]}
            envConfigured={envKeys[provider]}
          />
        ))}

        <ImageCountSlider value={draft.imageCount} onChange={(imageCount) => setDraft((d) => ({ ...d, imageCount }))} />

        <div className="space-y-3">
          <ChoicePicker
            icon={Sparkles}
            label="Prompt model"
            options={PROVIDER_OPTIONS}
            value={draft.promptProvider}
            onChange={(promptProvider) => setDraft((d) => ({ ...d, promptProvider }))}
          />
          <ChoicePicker
            icon={ImageIcon}
            label="Image model"
            options={PROVIDER_OPTIONS}
            value={draft.imageProvider}
            onChange={(imageProvider) => setDraft((d) => ({ ...d, imageProvider }))}
          />
        </div>

        <div className="flex items-center justify-end gap-3">
          <p role="alert" className="min-w-0 flex-1 pl-1 font-mono text-[10px] text-danger">
            {status === "failed" ? error : ""}
          </p>
          <button
            type="submit"
            disabled={status === "saving" || status === "saved"}
            className={`${PRIMARY_BUTTON} flex shrink-0 items-center gap-1.5 px-5 py-2`}
          >
            {status === "saved" && <Check size={12} />}
            {status === "saved" ? "Saved" : "Save"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
