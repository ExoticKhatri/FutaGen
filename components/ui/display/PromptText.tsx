interface PromptTextProps {
  text: string;
}

/** A prompt as it was written: mono, with its line breaks kept. */
export default function PromptText({ text }: PromptTextProps) {
  return <pre className="whitespace-pre-wrap wrap-break-word px-1 font-mono text-[11px] leading-relaxed text-foreground/80">{text}</pre>;
}
