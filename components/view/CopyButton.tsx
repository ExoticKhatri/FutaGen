import { Check, Copy } from "lucide-react";
import { ICON_BUTTON } from "./parts";

interface CopyButtonProps {
  text: string;
  copied: boolean;
  onCopy: (text: string) => void;
  label?: string;
}

export default function CopyButton({ text, copied, onCopy, label = "Copy" }: CopyButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onCopy(text)}
      disabled={!text}
      title={copied ? "Copied" : label}
      aria-label={copied ? "Copied" : label}
      className={`${ICON_BUTTON} ${copied ? "border-accent/30 text-accent" : ""}`}
    >
      {copied ? <Check size={11} /> : <Copy size={11} />}
    </button>
  );
}
