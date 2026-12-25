"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, Loader2, Trash2 } from "lucide-react";
import { traitRows } from "@/lib/library/rows";
import { fetchLibraryRecord, removeLibraryImage } from "@/services/libraryService";
import type { GenerationRecord, LibraryItem } from "@/types/library";
import { useClipboard } from "../../../utils/useClipboard";
import CopyButton from "../CopyButton";
import { Block, DANGER_TEXT_BUTTON, ICON_BUTTON, Rows, TEXT_BUTTON } from "../parts";

interface LibraryDetailProps {
  item: LibraryItem;
  onBack: () => void;
  /** Called once the image and its metadata are gone from storage. */
  onDeleted: () => void;
}

interface RecordState {
  record: GenerationRecord | null;
  error: string | null;
  loading: boolean;
}

function PromptBlock({ label, text }: { label: string; text: string }) {
  const clipboard = useClipboard();
  return (
    <Block label={label} action={<CopyButton text={text} copied={clipboard.copied} onCopy={clipboard.copy} />}>
      <pre className="whitespace-pre-wrap px-1 font-mono text-[11px] leading-relaxed text-foreground/80">{text}</pre>
    </Block>
  );
}

/** One saved image with everything it was made from. */
export default function LibraryDetail({ item, onBack, onDeleted }: LibraryDetailProps) {
  const [state, setState] = useState<RecordState>({ record: null, error: null, loading: true });
  const seedClipboard = useClipboard();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchLibraryRecord(item.id).then(({ record, error }) => {
      if (!cancelled) setState({ record, error, loading: false });
    });
    return () => {
      cancelled = true;
    };
  }, [item.id]);

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    const { error } = await removeLibraryImage(item.id);
    if (error) {
      setDeleteError(error);
      setDeleting(false);
      setConfirming(false);
      return;
    }
    onDeleted();
  };

  const { record, error, loading } = state;
  const details: [string, string][] = [
    ["Created", new Date(item.createdAt).toLocaleString()],
    ["Style", item.artStyle],
    ["Composition", item.composition],
    ["Ratio", item.ratio],
    ...(record
      ? ([["Prompt by", record.promptProvider], ["Image by", record.imageProvider]] as [string, string][])
      : []),
  ];

  return (
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onBack} className={TEXT_BUTTON}>
          <ArrowLeft size={11} />
          Library
        </button>
        <a href={item.url} target="_blank" rel="noopener noreferrer" title="Open original" aria-label="Open original" className={ICON_BUTTON}>
          <ExternalLink size={11} />
        </a>
      </div>

      <div className="flex max-h-[48vh] items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-raised/60">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.url} alt={`${item.artStyle} character`} className="max-h-[48vh] w-auto max-w-full object-contain" />
      </div>

      <Block
        label="Seed"
        value={item.seed}
        action={<CopyButton text={item.seed} copied={seedClipboard.copied} onCopy={seedClipboard.copy} />}
      >
        <Rows items={details} />
      </Block>

      {loading && (
        <div className="flex items-center gap-2 px-1 text-[9px] font-bold uppercase tracking-[0.2em] text-muted">
          <Loader2 size={12} className="animate-spin text-accent" />
          Loading details
        </div>
      )}
      {error && (
        <Block label="Error" tone="danger">
          <p className="px-1 text-[11px] text-foreground/80">{error}</p>
        </Block>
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

      <div className="flex items-center justify-end gap-2 pt-1">
        {deleteError && <span className="mr-auto px-1 text-[11px] text-danger/80">{deleteError}</span>}
        {confirming && (
          <button type="button" onClick={() => setConfirming(false)} disabled={deleting} className={TEXT_BUTTON}>
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={confirming ? handleDelete : () => setConfirming(true)}
          disabled={deleting}
          className={DANGER_TEXT_BUTTON}
        >
          {deleting ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />}
          {deleting ? "Deleting" : confirming ? "Confirm delete" : "Delete"}
        </button>
      </div>
    </div>
  );
}
