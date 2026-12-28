import { useRef } from "react";
import ScrollFade from "@/components/ui/layout/ScrollFade";
import { useColumnCount } from "@/hooks/library/useColumnCount";

/** Varied heights, so the placeholder looks like the grid it stands in for. */
const SKELETON_ASPECTS = ["2 / 3", "3 / 4", "1 / 1", "3 / 4", "2 / 3", "4 / 5"] as const;

/** Placeholder tiles shown in the same columns while the first page loads. */
export default function MasonrySkeleton() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const columns = useColumnCount(scrollerRef);

  return (
    <>
      <span role="status" className="sr-only">
        Loading the library
      </span>
      <ScrollFade ref={scrollerRef} aria-hidden frozen className="flex gap-2">
        {Array.from({ length: columns }, (_, c) => (
          <div key={c} className="flex min-w-0 flex-1 flex-col gap-2">
            {Array.from({ length: 4 }, (_, r) => (
              <div
                key={r}
                style={{ aspectRatio: SKELETON_ASPECTS[(c * 2 + r) % SKELETON_ASPECTS.length] }}
                className="animate-pulse rounded-xl border border-border bg-surface-raised/60"
              />
            ))}
          </div>
        ))}
      </ScrollFade>
    </>
  );
}
