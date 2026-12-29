import { useId, useLayoutEffect, useRef, type MouseEvent } from "react";
import { X } from "lucide-react";
import ProfileSections from "@/components/profile/ProfileSections";
import { useSheetDrag } from "@/hooks/dating/useSheetDrag";
import type { DatingProfile } from "@/types/dating";
import { TOUCH_TARGET } from "@/utils/buttons";
import NameAge from "./NameAge";
import Tags from "./Tags";

interface ProfileDrawerProps {
  profile: DatingProfile;
  open: boolean;
  onClose: () => void;
}

const SHEET =
  "inset-x-0 bottom-0 top-auto m-0 max-h-[88dvh] w-full max-w-none rounded-t-3xl border-x-0 border-b-0 translate-y-full open:translate-y-0 starting:open:translate-y-full";
const PANEL =
  "roomy:inset-y-6 roomy:left-auto roomy:right-6 roomy:h-[calc(100dvh-3rem)] roomy:max-h-none roomy:w-104 roomy:rounded-3xl roomy:border roomy:translate-y-0 roomy:translate-x-8 roomy:opacity-0 roomy:open:translate-x-0 roomy:open:opacity-100 roomy:starting:open:translate-y-0 roomy:starting:open:translate-x-8 roomy:starting:open:opacity-0";
/** `overlay` and `display` keep it on screen until it has slid out. */
const MOTION = "transition-[translate,opacity,overlay,display] transition-discrete duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]";
const BACKDROP = "backdrop:bg-black/50 roomy:backdrop:bg-black/20 lg:backdrop:bg-transparent";

/** Everything about her: a sheet from the bottom on phones, a panel beside her pictures where there is room. */
export default function ProfileDrawer({ profile, open, onClose }: ProfileDrawerProps) {
  const { name, age, bio, tags } = profile;
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const drag = useSheetDrag(onClose);

  // A native modal dialog traps focus, closes on Escape and hands focus back to her name.
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    element.showModal();
    // Focus on the text lets the arrow keys scroll it at once.
    content.current?.focus({ preventScroll: true });
    content.current?.scrollTo(0, 0);
    return () => element.close();
  }, [open]);

  const closeFromBackdrop = (e: MouseEvent) => {
    if (e.target === dialog.current) onClose();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      // Ignores the late event of a dialog that has been opened again since.
      onClose={() => !dialog.current?.open && onClose()}
      onClick={closeFromBackdrop}
      className={`fixed flex-col overflow-hidden border-white/15 bg-black/60 p-0 text-foreground shadow-2xl shadow-black/60 backdrop-blur-2xl backdrop-saturate-150 open:flex ${SHEET} ${PANEL} ${MOTION} ${BACKDROP}`}
    >
      <header {...drag} className="shrink-0 cursor-grab touch-none select-none px-5 pb-1.5 pt-2 active:cursor-grabbing roomy:cursor-auto roomy:touch-auto roomy:select-auto roomy:pt-3">
        <span aria-hidden className="mx-auto mb-1 block h-1 w-10 rounded-full bg-white/25 roomy:hidden" />
        <div className="flex items-center justify-between gap-3">
          <h2 id={titleId} className="min-w-0 text-xl">
            <NameAge name={name} age={age} />
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${name}'s profile`}
            className={`${TOUCH_TARGET} -mr-2 flex size-8 shrink-0 items-center justify-center rounded-full text-white/70 outline-none transition-colors hover:bg-white/10 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent/60`}
          >
            <X size={18} />
          </button>
        </div>
      </header>
      <div
        ref={content}
        tabIndex={0}
        role="region"
        aria-label={`About ${name}`}
        className="min-h-0 space-y-5 overflow-y-auto overscroll-contain px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-2 outline-none"
      >
        <Tags tags={tags} />
        <p className="wrap-break-word text-[15px] leading-relaxed text-foreground/90">{bio}</p>
        <ProfileSections profile={profile} />
      </div>
    </dialog>
  );
}
