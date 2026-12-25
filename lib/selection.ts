import { ART_STYLES } from "@/lib/artStyles";
import { ASPECT_RATIOS } from "@/lib/image/aspectRatio";
import { GENERATOR_CONFIG } from "@/lib/seed/config";

/** Suzume anime if it's enabled, otherwise the first enabled style. */
export const DEFAULT_ART_STYLE_ID =
  ART_STYLES.find((s) => s.id === "anime_suzume" && s.enabled)?.id ?? ART_STYLES.find((s) => s.enabled)?.id ?? "";

export interface ResolvedSelection {
  composition: { id: string; label: string };
  artStyle: { id: string; label: string; description: string };
  ratio: { id: string; label: string };
}

/** Turns the three selector ids into the labels and style description the prompt and library need. */
export function resolveSelection(compositionId: string, artStyleId: string, ratioId: string): ResolvedSelection {
  const artStyle = ART_STYLES.find((s) => s.id === artStyleId);
  return {
    composition: {
      id: compositionId,
      label: GENERATOR_CONFIG.COMPOSITIONS.find((c) => c.id === compositionId)?.label ?? compositionId,
    },
    artStyle: { id: artStyleId, label: artStyle?.label ?? "", description: artStyle?.description ?? "" },
    ratio: { id: ratioId, label: ASPECT_RATIOS.find((r) => r.id === ratioId)?.label ?? ratioId },
  };
}
