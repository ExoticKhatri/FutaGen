import { useRef, useState } from "react";
import { toOutputImage } from "@/lib/flow/outputImage";
import { loadApiKey } from "@/lib/settings/apiKeys";
import type { AiProvider } from "@/lib/settings/providers";
import { UNREADABLE_KEY_MESSAGE } from "@/services/aiService";
import { orElse, UNREACHABLE_MESSAGE } from "@/services/request";
import type { OutputImage } from "@/types/output";
import { generateFemboy } from "./actions";
import type { Look } from "./fields";

interface ImageState {
  running: boolean;
  image: OutputImage | null;
  error: string | null;
}

/** The latest picture and how to make one. A failed run keeps the picture before it. */
export function useFemboyImage() {
  const [state, setState] = useState<ImageState>({ running: false, image: null, error: null });
  // An image costs money, so a second press is refused at once, without waiting for a render.
  const busy = useRef(false);

  const generate = async (look: Look, provider: AiProvider) => {
    if (busy.current) return;
    busy.current = true;
    setState((prev) => ({ ...prev, running: true, error: null }));
    const apiKey = await loadApiKey(provider);
    const result =
      apiKey === null
        ? { images: [], error: UNREADABLE_KEY_MESSAGE }
        : await orElse(() => generateFemboy(look, provider, apiKey), { images: [], error: UNREACHABLE_MESSAGE });
    const [made] = result.images;
    setState((prev) => ({
      running: false,
      image: made ? toOutputImage(made) : prev.image,
      error: made ? null : (result.error ?? "No image came back."),
    }));
    busy.current = false;
  };

  return { ...state, generate };
}
