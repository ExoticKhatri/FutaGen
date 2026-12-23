import { PROMPT_ENHANCER_SYSTEM_PROMPT, EnhancePromptResult } from "./promptEnhancer";

/** Latest Gemini text model, used for prompt enhancement. */
export const DEFAULT_GEMINI_TEXT_MODEL = "gemini-3-pro";

const GENERATE_CONTENT_URL = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

/** Calls Gemini with the same fixed enhancer rules used for the OpenAI path. */
export async function requestEnhancedPromptGemini(
  semiPrompt: string,
  apiKey: string,
  model: string = DEFAULT_GEMINI_TEXT_MODEL
): Promise<EnhancePromptResult> {
  const trimmed = semiPrompt.trim();
  if (!trimmed) {
    return { prompt: null, error: "Nothing to enhance yet — select some traits first." };
  }

  try {
    const response = await fetch(GENERATE_CONTENT_URL(model), {
      method: "POST",
      headers: {
        "x-goog-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: PROMPT_ENHANCER_SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: trimmed }] }],
        generationConfig: { temperature: 0.8 },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Gemini enhance request failed (${response.status}):`, errorText);
      return { prompt: null, error: `Gemini request failed (${response.status}).` };
    }

    const json = await response.json();
    const parts = json?.candidates?.[0]?.content?.parts as { text?: string }[] | undefined;
    const enhanced = parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim();

    if (!enhanced) {
      return { prompt: null, error: "Gemini returned an empty prompt." };
    }

    return { prompt: enhanced, error: null };
  } catch (error: unknown) {
    console.error("requestEnhancedPromptGemini failed:", error);
    return { prompt: null, error: "Failed to reach Gemini." };
  }
}
