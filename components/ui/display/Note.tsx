import type { ReactNode } from "react";

interface NoteProps {
  children: ReactNode;
  danger?: boolean;
}

/** A short line about what is happening. A failure is announced to screen readers. */
export default function Note({ children, danger = false }: NoteProps) {
  return (
    <p role={danger ? "alert" : undefined} className={`px-1 font-mono text-[11px] ${danger ? "text-danger/80" : "text-muted"}`}>
      {children}
    </p>
  );
}
