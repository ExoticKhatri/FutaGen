import "server-only";
import { refusedMessage } from "@/lib/ai/failure";
import { requestAi, TEXT_TIMEOUT_MS } from "@/lib/ai/request";
import type { EnhancePromptResult } from "@/types/ai";
import type { PromptRequest } from "./enhance";
import { PROMPT_ENHANCER_SYSTEM_PROMPT } from "./systemPrompt";

/** OpenAI's named replacement for gpt-4o, which stops on 2027-01-14. It takes no `temperature`. */
export const DEFAULT_OPENAI_TEXT_MODEL = "gpt-6-luna";

interface ChatResponse {
  choices?: { message?: { content?: string | null; refusal?: string | null } }[];
}

/** Calls OpenAI with the fixed enhancer rules. */
export async function requestOpenAiPrompt({ semiPrompt, apiKey, model }: PromptRequest): Promise<EnhancePromptResult> {
  const { json, error } = await requestAi<ChatResponse>({
    provider: "openai",
    url: "https://api.openai.com/v1/chat/completions",
    apiKey,
    timeoutMs: TEXT_TIMEOUT_MS,
    retry: true,
    body: {
      model,
      messages: [
        { role: "system", content: PROMPT_ENHANCER_SYSTEM_PROMPT },
        { role: "user", content: semiPrompt },
      ],
    },
  });
  if (error !== null) return { prompt: null, error };

  const message = json?.choices?.[0]?.message;
  const prompt = message?.content?.trim();
  if (prompt) return { prompt, error: null };
  return { prompt: null, error: message?.refusal ? refusedMessage("OpenAI") : "OpenAI returned an empty prompt." };
}
