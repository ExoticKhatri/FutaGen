"use client";

import { useClipboard } from "../../utils/useClipboard";
import CopyButton from "./CopyButton";
import { Block } from "./parts";

/** A prompt with a copy button, in the same block style as everything else. */
export default function PromptBlock({ label, text }: { label: string; text: string }) {
  const clipboard = useClipboard();
  return (
    <Block label={label} action={<CopyButton text={text} copied={clipboard.copied} onCopy={clipboard.copy} />}>
      <pre className="whitespace-pre-wrap px-1 font-mono text-[11px] leading-relaxed text-foreground/80">{text}</pre>
    </Block>
  );
}
