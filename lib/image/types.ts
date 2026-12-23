/** Shared result shape for every image-generation provider (OpenAI, Gemini, ...). */

export interface GeneratedImage {
  imageBase64: string;
  mimeType: string;
}

export interface GenerateImageResult {
  images: GeneratedImage[];
  error: string | null;
}
