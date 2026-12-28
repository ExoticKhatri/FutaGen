import Block from "@/components/ui/display/Block";
import CopyButton from "@/components/ui/inputs/CopyButton";
import PromptText from "@/components/ui/display/PromptText";

interface PromptBlockProps {
  text: string;
  label: string;
}

/** A titled block holding a prompt and its copy button. */
export default function PromptBlock({ text, label }: PromptBlockProps) {
  return (
    <Block label={label} action={<CopyButton text={text} />}>
      <PromptText text={text} />
    </Block>
  );
}
