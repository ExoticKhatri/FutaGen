"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, Loader2, Trash2 } from "lucide-react";
import { fetchLibraryRecord, removeLibraryImage } from "@/services/libraryService";
import type { GenerationRecord, LibraryItem } from "@/types/library";
import CopyButton from "../CopyButton";
import { useClipboard } from "../useClipboard";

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

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60">{label}</span>
      <span className="break-words text-[11px] text-foreground/80">{value || "—"}</span>
    </div>
  );
}

function PromptBlock({ label, text }: { label: string; text: string }) {
  const clipboard = useClipboard();
  return (
    <div className="space-y-2 rounded-sm border border-border bg-surface-raised p-4">
      <div className="flex items-center justify-between">
        <span className="text-[9px] uppercase tracking-[0.2em] text-accent/60">{label}</span>
        <CopyButton text={text} copied={clipboard.copied} onCopy={clipboard.copy} />
      </div>
      <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-foreground/80">{text}</pre>
    </div>
  );
}

function traitRows(record: GenerationRecord): [string, string][] {
  return Object.entries(record.traits).flatMap(([category, value]) => {
    const text = Array.isArray(value) ? value.filter(Boolean).join(", ") : value;
    return text ? [[category, text] as [string, string]] : [];
  });
}

/** One saved image with everything it was made from — the grid item's metadata, then the full record. */
export default function LibraryDetail({ item, onBack, onDeleted }: LibraryDetailProps) {
  const [state, setState] = useState<RecordState>({ record: null, error: null, loading: true });
  const seedClipboard = useClipboard();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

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

  useEffect(() => {
    let cancelled = false;
    fetchLibraryRecord(item.id).then(({ record, error }) => {
      if (!cancelled) setState({ record, error, loading: false });
    });
    return () => {
      cancelled = true;
    };
  }, [item.id]);

  const { record, error, loading } = state;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto space-y-4 pr-0.5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 rounded-sm border border-accent/10 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-accent/80 transition-all hover:bg-accent hover:text-accent-foreground"
        >
          <ArrowLeft size={12} />
          Library
        </button>
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.15em] text-muted transition-colors hover:text-accent"
        >
          Original <ExternalLink size={11} />
        </a>
      </div>

      <div className="flex max-h-[60vh] items-center justify-center overflow-hidden rounded-sm border border-border bg-surface-raised">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.url} alt={`${item.artStyle} character`} className="max-h-[60vh] w-auto max-w-full object-contain" />
      </div>

      <div className="space-y-3 rounded-sm border border-border bg-surface-raised p-4">
        <div className="flex flex-col gap-0.5">
          <span className="flex items-center justify-between text-[9px] uppercase tracking-[0.2em] text-accent/60">
            Seed
            <CopyButton text={item.seed} copied={seedClipboard.copied} onCopy={seedClipboard.copy} iconOnly />
          </span>
          <span className="break-all font-mono text-[11px] text-foreground/80">{item.seed || "—"}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Created" value={new Date(item.createdAt).toLocaleString()} />
          <Field label="Art Style" value={item.artStyle} />
          <Field label="Composition" value={item.composition} />
          <Field label="Ratio" value={item.ratio} />
          {record && (
            <>
              <Field label="Prompt by" value={record.promptProvider} />
              <Field label="Image by" value={record.imageProvider} />
            </>
          )}
        </div>
      </div>

      <div className="space-y-2 rounded-sm border border-danger/20 bg-danger/5 p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] text-foreground/70">
            {confirming ? "Delete this image and all its saved details? This can’t be undone." : "Remove this image and its saved details."}
          </span>
          <div className="flex shrink-0 gap-2">
            {confirming && (
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={deleting}
                className="rounded-sm border border-border px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-muted transition-all hover:text-foreground disabled:opacity-40"
              >
                Cancel
              </button>
            )}
            <button
              type="button"
              onClick={confirming ? handleDelete : () => setConfirming(true)}
              disabled={deleting}
              className="flex items-center gap-1.5 rounded-sm border border-danger/30 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-danger/90 transition-all hover:bg-danger hover:text-white disabled:opacity-60"
            >
              {deleting ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
              {deleting ? "Deleting" : confirming ? "Confirm delete" : "Delete"}
            </button>
          </div>
        </div>
        {deleteError && <p className="text-[11px] text-danger/80">{deleteError}</p>}
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted">
          <Loader2 size={12} className="animate-spin text-accent" />
          Loading details...
        </div>
      )}
      {error && <p className="rounded-sm border border-danger/20 bg-danger/5 p-3 text-[11px] text-danger/80">{error}</p>}

      {record && (
        <>
          <div className="rounded-sm border border-border bg-surface-raised p-4">
            <span className="mb-2.5 block text-[9px] uppercase tracking-[0.2em] text-accent/60">Traits</span>
            <ul className="space-y-2">
              {record.body.summary.map(([label, value]) => (
                <li key={label} className="flex flex-col gap-0.5">
                  <span className="text-[9px] uppercase tracking-[0.15em] text-muted">Body · {label}</span>
                  <span className="text-[11px] text-foreground/80">{value}</span>
                </li>
              ))}
              {traitRows(record).map(([category, value]) => (
                <li key={category} className="flex flex-col gap-0.5">
                  <span className="text-[9px] uppercase tracking-[0.15em] text-muted">{category}</span>
                  <span className="text-[11px] text-foreground/80">{value}</span>
                </li>
              ))}
            </ul>
          </div>
          <PromptBlock label={record.promptEnhanced ? "Final prompt" : "Final prompt (not enhanced)"} text={record.prompt} />
          {record.promptEnhanced && <PromptBlock label="Semi prompt" text={record.semiPrompt} />}
        </>
      )}
    </div>
  );
}
