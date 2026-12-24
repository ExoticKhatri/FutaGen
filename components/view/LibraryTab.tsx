import { Library } from "lucide-react";

/** Placeholder — the Library tab (saved/past generations) is built later. */
export default function LibraryTab() {
  return (
    <div className="flex-1 min-h-0 flex items-center justify-center rounded-sm border border-dashed border-border bg-surface-raised">
      <div className="flex flex-col items-center gap-2 text-muted">
        <Library size={20} />
        <span className="text-[10px] uppercase tracking-[0.15em]">Library — coming soon</span>
      </div>
    </div>
  );
}
