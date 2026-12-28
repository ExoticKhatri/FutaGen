/** What the AI steps hand back, whichever provider made it. */

export interface GeneratedImage {
  imageBase64: string;
  mimeType: string;
}

export interface GenerateImageResult {
  images: GeneratedImage[];
  /** Set only when there is no image at all. */
  error: string | null;
  /** Why there are fewer images than asked for, when the provider said. */
  missingReason?: string;
}

export interface EnhancePromptResult {
  prompt: string | null;
  error: string | null;
}
