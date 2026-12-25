"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { Hash, RefreshCcw } from "lucide-react";
import { generateRandomSeed } from "@/lib/seed/seedGen";

/** What the parent can call on the editor through its ref. */
export interface SeedEditorHandle {
  triggerRandomize: () => void;
}

interface SeedEditorProps {
  onSeedUpdate: (newSeed: string) => void;
  currentSeed?: string; // Accept the external seed from the page
  /** Required length for the current character count (version char + characterCount * UNIT_LENGTH) */
  maxLength: number;
  /** How many characters the randomize button should generate traits for */
  characterCount: number;
  disable?: boolean;
  /** Overrides the default full-random generator — lets the parent preserve
   *  locked traits by re-applying them onto a freshly generated seed. */
  buildRandomSeed?: () => string;
  /** Called with every seed the randomize button (or a reroll) produces, including the first one. */
  onRandomize?: (seed: string) => void;
}

const SeedEditor = forwardRef<SeedEditorHandle, SeedEditorProps>((props, ref) => {
  const { onSeedUpdate, currentSeed, maxLength: MAX_LENGTH, characterCount, disable = false, buildRandomSeed, onRandomize } = props;

  // Initialize with currentSeed if available, otherwise empty
  const [internalSeed, setInternalSeed] = useState(currentSeed || "");

  const onSeedUpdateRef = useRef(onSeedUpdate);

  useEffect(() => {
    onSeedUpdateRef.current = onSeedUpdate;
  }, [onSeedUpdate]);

  /**
   * SYNC LOOP:
   * This effect listens for changes to 'currentSeed' coming from the parent.
   * If a trait selector updates the seed, this will update the text area.
   */
  // Tracks the last seed value we received from the parent so we can diff
  // without adding internalSeed to the dep array (which would cause a loop).
  const lastExternalSeed = useRef(currentSeed ?? "");

  useEffect(() => {
    if (currentSeed !== undefined && currentSeed !== lastExternalSeed.current) {
      lastExternalSeed.current = currentSeed;
      setInternalSeed(currentSeed);
    }
  }, [currentSeed]);

  const handleRandomize = useCallback(() => {
    if (disable) return;

    const newSeed = buildRandomSeed ? buildRandomSeed() : generateRandomSeed(characterCount);
    setInternalSeed(newSeed);
    onSeedUpdateRef.current(newSeed);
    onRandomize?.(newSeed);
  }, [disable, characterCount, buildRandomSeed, onRandomize]);

  useImperativeHandle(ref, () => ({
    triggerRandomize: () => {
      handleRandomize();
    },
  }));

  // Only trigger initial randomize if the seed is currently empty
  useEffect(() => {
    if (!internalSeed && !disable) {
      handleRandomize();
    }
  }, [handleRandomize, internalSeed, disable]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const rawValue = e.target.value
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, MAX_LENGTH);

    setInternalSeed(rawValue);
    onSeedUpdate(rawValue);
  };

  return (
    <section className="relative group w-full">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <Hash size={12} className={disable ? "text-muted" : "text-accent"} />
          <h2 className="text-[10px] uppercase text-foreground/90 font-bold tracking-[0.2em]">
            Entropy Hash
          </h2>
        </div>
      </div>

      <div className={`relative overflow-hidden rounded-[18px] border transition-all ${
        disable
          ? "border-border bg-surface-raised/50 cursor-not-allowed"
          : "border-border bg-surface-raised focus-within:border-accent/30"
      }`}>
        <textarea
          value={internalSeed}
          onChange={handleChange}
          disabled={disable}
          className="w-full h-22 md:h-26 xl:h-22 bg-transparent p-4 pb-12 text-[14px] md:text-[12px] xl:text-[14px] font-mono text-accent leading-relaxed uppercase outline-none resize-none selection:bg-accent/20 disabled:cursor-not-allowed"
          spellCheck={false}
          placeholder={disable ? "SYSTEM_LOCKED..." : "AWAITING_SYSTEM_SEED..."}
        />

        <div className="absolute bottom-3 right-3 z-10">
          <button
            type="button"
            onClick={handleRandomize}
            disabled={disable}
            title={disable ? "System Locked" : "Internal Randomize"}
            className={`group flex p-2 items-center justify-center rounded-xl transition-all ${
              disable
                ? "bg-surface-raised text-muted border border-border cursor-not-allowed"
                : "bg-accent/5 border border-accent/10 hover:bg-accent hover:text-accent-foreground"
            }`}
          >
            <RefreshCcw
              size={14}
              className={disable ? "" : "group-hover:rotate-180 transition-transform duration-700 ease-in-out"}
            />
          </button>
        </div>
      </div>
    </section>
  );
});

SeedEditor.displayName = "SeedEditor";
export default SeedEditor;
