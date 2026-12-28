import type { ComponentProps } from "react";

/** One blurred strip and one colour fade. A single layer, because live blur is costly to scroll under on phones. */
function EdgeFade({ edge }: { edge: "top" | "bottom" }) {
  const top = edge === "top";
  const side = top ? "top-0" : "bottom-0";
  // The blur is strongest at the very edge and fades out toward the content.
  const mask = `linear-gradient(to ${top ? "bottom" : "top"}, #000 0%, transparent 100%)`;
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 h-8 ${side}`}>
      <div className={`absolute inset-x-0 h-8 backdrop-blur-[3px] ${side}`} style={{ maskImage: mask }} />
      <div className={`absolute inset-x-0 h-6 from-surface to-transparent ${side} ${top ? "bg-linear-to-b" : "bg-linear-to-t"}`} />
    </div>
  );
}

/** Every other prop (ref, onScroll, ...) goes to the scrolling element. */
interface ScrollFadeProps extends ComponentProps<"div"> {
  /** Extra classes for the outer box, e.g. margins. */
  frameClassName?: string;
  /** Stops scrolling, for placeholders. */
  frozen?: boolean;
}

/**
 * A scroll area whose content dissolves into a gradual blur at the top and bottom instead of being cut off.
 * It fills the space left in a flex column. The padding matches the fade height, so the first and last rows
 * rest clear of the blur and only enter it while scrolling.
 */
export default function ScrollFade({ frameClassName = "", frozen = false, className = "", children, ...props }: ScrollFadeProps) {
  return (
    <div className={`relative min-h-0 flex-1 ${frameClassName}`}>
      <div {...props} className={`h-full py-8 ${frozen ? "overflow-hidden" : "overflow-y-auto"} ${className}`}>
        {children}
      </div>
      <EdgeFade edge="top" />
      <EdgeFade edge="bottom" />
    </div>
  );
}
