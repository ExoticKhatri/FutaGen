import "server-only";
import { refusedMessage } from "@/lib/ai/failure";
import { requestAi, TEXT_TIMEOUT_MS } from "@/lib/ai/request";
import type { EnhancePromptResult } from "@/types/ai";
import type { PromptRequest } from "./enhance";
import { PROMPT_ENHANCER_SYSTEM_PROMPT } from "./systemPrompt";

/** Google's current general text model. It takes no `temperature`. */
export const DEFAULT_GEMINI_TEXT_MODEL = "gemini-3.8-flash";

const GENERATE_CONTENT_URL = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

interface GenerateContentResponse {
  candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
}

/** The ways Gemini ends an answer because of the content rather than because it is done. */
const REFUSALS = new Set(["SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "RECITATION", "SPII"]);

/** Calls Gemini with the same fixed enhancer rules used for the OpenAI path. */
export async function requestGeminiPrompt({ semiPrompt, apiKey, model }: PromptRequest): Promise<EnhancePromptResult> {
  const { json, error } = await requestAi<GenerateContentResponse>({
    provider: "gemini",
    url: GENERATE_CONTENT_URL(model),
    apiKey,
    timeoutMs: TEXT_TIMEOUT_MS,
    retry: true,
    body: {
      systemInstruction: { parts: [{ text: PROMPT_ENHANCER_SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: semiPrompt }] }],
    },
  });
  if (error !== null) return { prompt: null, error };

  const candidate = json?.candidates?.[0];
  // Checked first: an answer cut off for its content would otherwise be used half finished.
  if (json?.promptFeedback?.blockReason || REFUSALS.has(candidate?.finishReason ?? "")) {
    return { prompt: null, error: refusedMessage("Gemini") };
  }
  const prompt = (candidate?.content?.parts ?? []).map((part) => part.text ?? "").join("").trim();
  return prompt ? { prompt, error: null } : { prompt: null, error: "Gemini returned an empty prompt." };
}
