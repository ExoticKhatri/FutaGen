import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  text: string;
  copied: boolean;
  onCopy: (text: string) => void;
  label?: string;
  /** Icon-only — no text label, square padding instead of pill padding. */
  iconOnly?: boolean;
}

export default function CopyButton({ text, copied, onCopy, label = "Copy", iconOnly = false }: CopyButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onCopy(text)}
      disabled={!text}
      title={copied ? "Copied" : label}
      className={`flex items-center gap-1.5 rounded-sm border border-accent/10 text-accent/80 hover:bg-accent hover:text-accent-foreground transition-all disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-accent/80 ${
        iconOnly ? "p-1.5" : "px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em]"
      }`}
    >
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {!iconOnly && (copied ? "Copied" : label)}
    </button>
  );
}
