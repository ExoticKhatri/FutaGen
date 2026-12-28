import type { LabelledRow } from "@/types/row";

interface RowsProps {
  items: readonly LabelledRow[];
}

/** Label / value rows — one line each, so a long selection stays short. */
export default function Rows({ items }: RowsProps) {
  return (
    <dl className="space-y-1.5 px-1">
      {items.map(([label, value]) => (
        <div key={label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-2">
          <dt className="truncate text-[9px] font-bold uppercase tracking-[0.15em] text-muted">{label}</dt>
          <dd className="wrap-break-word font-mono text-[11px] text-foreground/90">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
