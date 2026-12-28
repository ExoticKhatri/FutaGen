import type { ReactNode } from "react";

interface SectionTitleProps {
  icon: ReactNode;
  children: ReactNode;
  /** Id for the heading, so the section it names can point at it with aria-labelledby. */
  id?: string;
  /** Mutes the icon (a locked or disabled section). */
  dimmed?: boolean;
  /** Small controls on the right of the title. */
  aside?: ReactNode;
}

/** Icon + caps title: the heading of each controls section and of the settings window. */
export default function SectionTitle({ icon, children, id, dimmed = false, aside }: SectionTitleProps) {
  return (
    <div className="flex min-h-6 items-center justify-between gap-2 px-1">
      <div className={`flex min-w-0 items-center gap-2 ${dimmed ? "text-muted" : "text-accent"}`}>
        {icon}
        <h2 id={id} className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">
          {children}
        </h2>
      </div>
      {aside}
    </div>
  );
}
