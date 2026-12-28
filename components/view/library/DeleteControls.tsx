import { useEffect, useRef, useState, type FormEvent } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { DANGER_TEXT_BUTTON, TEXT_BUTTON, TOUCH_TARGET } from "@/utils/buttons";
import Note from "@/components/ui/display/Note";
import { loadDeletePin, saveDeletePin } from "@/lib/library/savedPin";
import { removeLibraryImage } from "@/services/libraryService";

interface DeleteControlsProps {
  id: string;
  /** Called once the image and its metadata are gone from storage. */
  onDeleted: (id: string) => void;
}

/** Delete, then confirm. The PIN is asked for until the server has accepted it once. */
export default function DeleteControls({ id, onDeleted }: DeleteControlsProps) {
  const [step, setStep] = useState<"idle" | "confirm" | "deleting">("idle");
  const [savedPin, setSavedPin] = useState("");
  const [typedPin, setTypedPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const deleting = step === "deleting";
  const formRef = useRef<HTMLFormElement>(null);

  // It sits at the foot of a long page: keep the PIN box and any message in view.
  // The braces matter: newer browsers return a promise here, which React would call as a cleanup.
  useEffect(() => {
    formRef.current?.scrollIntoView({ block: "nearest" });
  }, [step, error]);

  const start = async () => {
    setSavedPin(await loadDeletePin());
    setStep("confirm");
  };

  const cancel = () => {
    setStep("idle");
    setTypedPin("");
    setError(null);
  };

  const confirm = async (event: FormEvent) => {
    event.preventDefault();
    const pin = savedPin || typedPin;
    if (!pin) return;
    setStep("deleting");
    setError(null);
    const result = await removeLibraryImage(id, pin);
    if (result.pinRejected) {
      await saveDeletePin("");
      setSavedPin("");
      setTypedPin("");
    }
    if (result.error) {
      setError(result.error);
      setStep("confirm");
      return;
    }
    await saveDeletePin(pin);
    onDeleted(id);
  };

  const button = `${DANGER_TEXT_BUTTON} ${TOUCH_TARGET}`;

  if (step === "idle") {
    return (
      <div className="flex justify-end pt-1">
        <button type="button" onClick={start} className={button}>
          <Trash2 size={11} />
          Delete
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={confirm} className="space-y-2 pt-1">
      {error && <Note danger>{error}</Note>}
      <div className="flex items-center justify-end gap-2">
        {!savedPin && (
          <input
            type="password"
            inputMode="numeric"
            value={typedPin}
            onChange={(e) => setTypedPin(e.target.value)}
            placeholder="Delete PIN"
            aria-label="Delete PIN"
            autoFocus
            autoComplete="off"
            data-1p-ignore
            data-lpignore="true"
            className="min-w-0 flex-1 rounded-md border border-border bg-background/40 px-2.5 py-1.5 font-mono text-[11px] text-foreground/90 outline-none placeholder:text-muted focus:border-accent/40"
          />
        )}
        <button type="button" onClick={cancel} disabled={deleting} className={`${TEXT_BUTTON} ${TOUCH_TARGET}`}>
          Cancel
        </button>
        <button type="submit" disabled={deleting || (!savedPin && !typedPin)} className={button}>
          {deleting ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />}
          {deleting ? "Deleting" : "Confirm delete"}
        </button>
      </div>
    </form>
  );
}
