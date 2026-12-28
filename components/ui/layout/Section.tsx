import { useId, type ReactNode } from "react";
import SectionTitle from "./SectionTitle";

interface SectionProps {
  icon: ReactNode;
  title: ReactNode;
  /** Id for the title's text, when something else needs to be named by it too. */
  titleId?: string;
  dimmed?: boolean;
  /** From md up, puts the title and the content on two rows of the parent grid, level with the sections beside it. */
  aligned?: boolean;
  /** Extra classes on the section, e.g. its place in the parent's layout. */
  className?: string;
  children: ReactNode;
}

const ALIGNED = "md:row-span-2 md:grid md:min-w-0 md:grid-rows-subgrid md:space-y-0";

/** A titled block of the controls: a labelled region, its heading, and one gap below the heading. */
export default function Section({ icon, title, titleId, dimmed, aligned = false, className = "", children }: SectionProps) {
  const ownId = useId();
  const headingId = titleId ?? ownId;
  return (
    <section aria-labelledby={headingId} className={`space-y-3 ${aligned ? ALIGNED : ""} ${className}`}>
      <SectionTitle id={headingId} icon={icon} dimmed={dimmed}>
        {title}
      </SectionTitle>
      {children}
    </section>
  );
}
