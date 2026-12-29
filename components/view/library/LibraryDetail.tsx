"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Loader2 } from "lucide-react";
import Block from "@/components/ui/display/Block";
import CopyButton from "@/components/ui/inputs/CopyButton";
import Note from "@/components/ui/display/Note";
import Rows from "@/components/ui/display/Rows";
import { ICON_BUTTON, TEXT_BUTTON, TOUCH_TARGET } from "@/utils/buttons";
import { useLibraryRecord } from "@/hooks/library/useLibraryRecord";
import { DEFAULT_MODE_ID, modeRef } from "@/lib/options/mode";
import { traitRows } from "@/lib/seed/rows";
import type { LibraryItem } from "@/types/library";
import DeleteControls from "./DeleteControls";
import PromptBlock from "./PromptBlock";

interface LibraryDetailProps {
  item: LibraryItem;
  onBack: () => void;
  /** Absent at the first and last loaded image. */
  onPrevious?: () => void;
  onNext?: () => void;
  onDeleted: (id: string) => void;
  onUseSeed: (seed: string) => void;
  /** False while a generation is running — the seed editor is locked then. */
  canUseSeed: boolean;
}

const HEADER_BUTTON = `${ICON_BUTTON} ${TOUCH_TARGET}`;

/** One saved image with everything it was made from. Arrow keys move between images, Escape goes back. */
export default function LibraryDetail({ item, onBack, onPrevious, onNext, onDeleted, onUseSeed, canUseSeed }: LibraryDetailProps) {
  const { record, error, loading, retry } = useLibraryRecord(item.id);
  const [usedSeed, setUsedSeed] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => rootRef.current?.focus({ preventScroll: true }), []);

  const handleKey = (e: KeyboardEvent) => {
    // The PIN box keeps its own arrows and Escape.
    if (e.target instanceof HTMLInputElement) return;
    const action = e.key === "Escape" ? onBack : e.key === "ArrowLeft" ? onPrevious : e.key === "ArrowRight" ? onNext : undefined;
    if (!action) return;
    e.preventDefault();
    action();
  };

  const details: [string, string][] = [
    ["Created", new Date(item.createdAt).toLocaleString()],
    ["Style", item.artStyle],
    ["Framing", item.framing],
    ["Ratio", item.ratio],
    ...(record
      ? ([["Mode", record.mode?.label ?? modeRef(DEFAULT_MODE_ID).label], ...(record.background ? [["Background", record.background.label]] : []), ["Prompt by", record.promptProvider], ["Image by", record.imageProvider]] as [string, string][])
      : []),
  ];

  return (
    <div ref={rootRef} tabIndex={-1} onKeyDown={handleKey} className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5 outline-none">
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={onBack} className={`${TEXT_BUTTON} ${TOUCH_TARGET}`}>
          <ArrowLeft size={11} />
          Library
        </button>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onPrevious} disabled={!onPrevious} title="Previous image" aria-label="Previous image" className={HEADER_BUTTON}>
            <ChevronLeft size={12} />
          </button>
          <button type="button" onClick={onNext} disabled={!onNext} title="Next image" aria-label="Next image" className={HEADER_BUTTON}>
            <ChevronRight size={12} />
          </button>
          <a href={item.downloadUrl} title="Download image" aria-label="Download image" className={HEADER_BUTTON}>
            <Download size={11} />
          </a>
        </div>
      </div>

      <div className="flex max-h-[48vh] items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-raised/60">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          title="Open original"
          aria-label={`Open the original ${item.artStyle} image in a new tab`}
          className="cursor-zoom-in -outline-offset-2"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={item.id} src={item.previewUrl} alt={`${item.artStyle} character`} className="max-h-[48vh] w-auto max-w-full object-contain" />
        </a>
      </div>

      <Block
        label="Seed"
        value={item.seed}
        action={<CopyButton text={item.seed} />}
      >
        <Rows items={details} />
        <button
          type="button"
          onClick={() => {
            onUseSeed(item.seed);
            setUsedSeed(item.seed);
          }}
          disabled={!item.seed || !canUseSeed}
          className={`${TEXT_BUTTON} ${TOUCH_TARGET} w-full`}
        >
          {usedSeed && usedSeed === item.seed ? "Seed loaded" : "Use this seed"}
        </button>
      </Block>

      {loading && (
        <div role="status" className="flex items-center gap-2">
          <Loader2 size={12} className="animate-spin text-accent" />
          <Note>Loading details…</Note>
        </div>
      )}
      {error && (
        <div className="flex items-center justify-between gap-2">
          <Note danger>{error}</Note>
          <button type="button" onClick={retry} className={`${TEXT_BUTTON} ${TOUCH_TARGET} shrink-0`}>
            Retry
          </button>
        </div>
      )}

      {record && (
        <>
          <Block label="Traits">
            <Rows items={[...record.body.summary, ...traitRows(record.traits)]} />
          </Block>
          <PromptBlock label={record.promptEnhanced ? "Prompt" : "Prompt · not enhanced"} text={record.prompt} />
          {record.promptEnhanced && <PromptBlock label="Semi prompt" text={record.semiPrompt} />}
        </>
      )}

      <DeleteControls key={item.id} id={item.id} onDeleted={onDeleted} />
    </div>
  );
}
