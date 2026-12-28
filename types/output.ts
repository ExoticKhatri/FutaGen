export interface OutputImage {
  /** A data URL, ready for `<img>` and download links. */
  src: string;
  extension: string;
}

/** Fewer images came back than were asked for. */
export interface Shortfall {
  asked: number;
  /** What the provider said, or null when it said nothing. */
  reason: string | null;
}

/** The prompt a run stopped on when it made no image: the enhanced one if it got that far. */
export interface UnusedPrompt {
  kind: "semi" | "enhanced";
  text: string;
}
