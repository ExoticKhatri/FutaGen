import Note from "@/components/ui/display/Note";
import { clearSavedSeed } from "@/lib/seed/savedSeed";
import { PRIMARY_BUTTON, TEXT_BUTTON, TOUCH_TARGET } from "@/utils/buttons";

interface PageErrorProps {
  onRetry: () => void;
}

/** The saved seed goes too, in case that seed is what breaks the page. */
function startOver() {
  clearSavedSeed();
  window.location.reload();
}

/** Shown if something on the page throws while rendering, instead of a blank screen. */
export default function PageError({ onRetry }: PageErrorProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-4 text-center">
      <Note danger>Something went wrong on this page.</Note>
      <button type="button" onClick={onRetry} className={`${PRIMARY_BUTTON} px-5 py-2`}>
        Try again
      </button>
      <button type="button" onClick={startOver} className={`${TEXT_BUTTON} ${TOUCH_TARGET}`}>
        Start with a new character
      </button>
    </main>
  );
}
