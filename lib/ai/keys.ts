import "server-only";
import { AI_PROVIDERS, PROVIDERS, type AiProvider, type EnvKeyAvailability } from "@/lib/settings/providers";

const serverKey = (provider: AiProvider): string => process.env[PROVIDERS[provider].envVar]?.trim() ?? "";

/** The key for one request: the one saved in the browser wins, then the server's own. "" when there is neither. */
export function resolveApiKey(provider: AiProvider, clientApiKey: string | undefined): string {
  return clientApiKey?.trim() || serverKey(provider);
}

export function missingKeyMessage(provider: AiProvider): string {
  return `No ${PROVIDERS[provider].name} API key. Add yours in Settings.`;
}

/** Which providers the server has its own key for, never the keys themselves. */
export function serverKeyAvailability(): EnvKeyAvailability {
  return Object.fromEntries(AI_PROVIDERS.map((p) => [p, serverKey(p) !== ""])) as EnvKeyAvailability;
}
