import { generateImagesForUpload, uploadGeneratedImages, type GeneratedImages } from "@/actions/images";
import { enhancePrompt } from "@/actions/prompt";
import { modeById } from "@/lib/options/mode";
import type { AspectRatioId } from "@/lib/options/aspectRatio";
import type { EnhancePromptResult } from "@/types/ai";
import { loadApiKey } from "@/lib/settings/apiKeys";
import type { AppSettings } from "@/lib/settings/appSettings";
import type { GenerationDetails, SaveOutcome } from "@/types/library";
import { orElse, UNREACHABLE_MESSAGE } from "./request";

/**
 * Single entry point for every AI call the app makes. Components call these
 * instead of importing actions/* directly.
 *
 * Browser-only: the API key is decrypted here, for the one request, and goes
 * straight into the server action — it is never kept in app state.
 *
 * Nothing here rejects: an unreachable server comes back as an ordinary error.
 */

export const UNREADABLE_KEY_MESSAGE = "Your saved key can't be read. Enter it again in Settings.";
/** The server carries on without the browser, so pressing Generate again could pay for the same images twice. */
export const LOST_IMAGES_MESSAGE =
  "The connection was lost. Your images may still be saved, so check the Library before trying again.";
export const LOST_UNSAVED_IMAGES_MESSAGE =
  "The connection was lost before your images arrived. They are not in the Library, because the upload is switched off.";
export const LOST_UPLOAD_MESSAGE = "The connection was lost. The server may still save your images, so check the Library in a minute.";

export async function generatePrompt(semiPrompt: string, settings: AppSettings): Promise<EnhancePromptResult> {
  const provider = settings.promptProvider;
  const apiKey = await loadApiKey(provider);
  if (apiKey === null) return { prompt: null, error: UNREADABLE_KEY_MESSAGE };
  return orElse(() => enhancePrompt(provider, semiPrompt, settings.mode, settings.background, apiKey), { prompt: null, error: UNREACHABLE_MESSAGE });
}

const noImages = (error: string): GeneratedImages => ({ images: [], error, uploadToken: null });

/**
 * Generates the images. With `details`, the server also keeps them ready for `uploadImages`, which saves them
 * to the library; without, they are only shown.
 */
export async function generateImages(
  prompt: string,
  settings: AppSettings,
  aspectRatioId: AspectRatioId,
  details: GenerationDetails | null
): Promise<GeneratedImages> {
  const { imageProvider: provider, imageCount: count } = settings;
  const large = modeById(settings.mode).largeImage ?? false;
  const clientApiKey = await loadApiKey(provider);
  if (clientApiKey === null) return noImages(UNREADABLE_KEY_MESSAGE);
  // Offline from the start: nothing is sent, so nothing can have been made.
  if (navigator.onLine === false) return noImages(UNREACHABLE_MESSAGE);
  return orElse(
    () => generateImagesForUpload({ prompt, provider, clientApiKey, count, aspectRatioId, large, details }),
    noImages(details ? LOST_IMAGES_MESSAGE : LOST_UNSAVED_IMAGES_MESSAGE)
  );
}

/** Saves the images of one generation to the library. */
export async function uploadImages(uploadToken: string): Promise<SaveOutcome> {
  return orElse(() => uploadGeneratedImages(uploadToken), { saved: 0, error: LOST_UPLOAD_MESSAGE });
}
