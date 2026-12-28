/** Every AI provider the app can use, in the order Settings shows them. */
export const AI_PROVIDERS = ["openai", "gemini"] as const;

export type AiProvider = (typeof AI_PROVIDERS)[number];

/** `envVar` is only the variable's name; its value is read on the server alone. */
export const PROVIDERS: Record<AiProvider, { name: string; keyLabel: string; keyPlaceholder: string; envVar: string }> = {
  openai: { name: "OpenAI", keyLabel: "OpenAI key", keyPlaceholder: "sk-...", envVar: "OPENAI_API_KEY" },
  gemini: { name: "Gemini", keyLabel: "Gemini key", keyPlaceholder: "AIza...", envVar: "GEMINI_API_KEY" },
};

/** Which providers the server has its own key for. */
export type EnvKeyAvailability = Record<AiProvider, boolean>;

/** No key anywhere: the state before the browser and the server have been asked. */
export const NO_KEYS: Record<AiProvider, boolean> = { openai: false, gemini: false };

export function isAiProvider(value: unknown): value is AiProvider {
  return (AI_PROVIDERS as readonly unknown[]).includes(value);
}
