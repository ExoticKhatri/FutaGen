import { generateAndSaveImages, type GenerateAndSaveResult } from "@/actions/images";
import { enhancePrompt } from "@/actions/prompt";
import type { AspectRatioId } from "@/lib/options/aspectRatio";
import type { EnhancePromptResult } from "@/types/ai";
import { loadApiKey } from "@/lib/settings/apiKeys";
import type { AppSettings } from "@/lib/settings/appSettings";
import type { GenerationDetails } from "@/types/library";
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

export async function generatePrompt(semiPrompt: string, settings: AppSettings): Promise<EnhancePromptResult> {
  const provider = settings.promptProvider;
  const apiKey = await loadApiKey(provider);
  if (apiKey === null) return { prompt: null, error: UNREADABLE_KEY_MESSAGE };
  return orElse(() => enhancePrompt(provider, semiPrompt, settings.mode, apiKey), { prompt: null, error: UNREACHABLE_MESSAGE });
}

const noImages = (error: string): GenerateAndSaveResult => ({ images: [], error, save: { saved: 0, error: null } });

/**
 * Generates the images and saves each one — with `details` — to the library.
 * Saving happens server-side in the same round trip; the images come back either way.
 */
export async function generateImages(
  prompt: string,
  settings: AppSettings,
  aspectRatioId: AspectRatioId,
  details: GenerationDetails
): Promise<GenerateAndSaveResult> {
  const { imageProvider: provider, imageCount: count } = settings;
  const clientApiKey = await loadApiKey(provider);
  if (clientApiKey === null) return noImages(UNREADABLE_KEY_MESSAGE);
  // Offline from the start: nothing is sent, so nothing can have been made.
  if (navigator.onLine === false) return noImages(UNREACHABLE_MESSAGE);
  return orElse(
    () => generateAndSaveImages({ prompt, provider, clientApiKey, count, aspectRatioId, details }),
    noImages(LOST_IMAGES_MESSAGE)
  );
}
