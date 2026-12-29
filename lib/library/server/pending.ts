import "server-only";
import { randomUUID } from "node:crypto";
import type { GeneratedImage } from "@/types/ai";
import type { GenerationMeta, SaveOutcome } from "@/types/library";
import { saveGeneration } from "./save";

/**
 * Generated images waiting to be uploaded. They stay on the server between the two phases, so the pixels never
 * travel back up from the browser, which only gets a token to ask for the upload with.
 */

/** Images nobody asks for by then are saved anyway: they were paid for, and the browser may have lost its connection. */
export const UNCLAIMED_MS = 60_000;
/** How long an outcome is remembered, so that asking late or twice gets the same answer. */
export const OUTCOME_MS = 10 * 60_000;

interface Waiting {
  images: GeneratedImage[];
  meta: GenerationMeta | null;
  timer: ReturnType<typeof setTimeout>;
}
type Held = Waiting | { saving: Promise<SaveOutcome> };

// On globalThis, so every server bundle sees the same images.
const shared = globalThis as typeof globalThis & { futagenHeldImages?: Map<string, Held> };
const held = (shared.futagenHeldImages ??= new Map<string, Held>());

/** Keeps the images for the upload and returns the token that starts it. */
export function holdForUpload(images: GeneratedImage[], meta: GenerationMeta | null): string {
  const token = randomUUID();
  const timer = setTimeout(() => void uploadHeld(token), UNCLAIMED_MS);
  held.set(token, { images, meta, timer });
  return token;
}

/** Saves the images behind a token, once however often it is asked. Null when the server does not have them. */
export async function uploadHeld(token: string): Promise<SaveOutcome | null> {
  const entry = held.get(token);
  if (!entry) return null;
  if ("saving" in entry) return entry.saving;

  clearTimeout(entry.timer);
  const saving = saveGeneration(entry.images, entry.meta);
  // Replaces the entry, which lets go of the images.
  held.set(token, { saving });
  setTimeout(() => held.delete(token), OUTCOME_MS).unref();
  return saving;
}
