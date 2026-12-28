import { checkEnvKeyAvailability } from "@/actions/settings";
import { NO_KEYS, type EnvKeyAvailability } from "@/lib/settings/providers";
import { orElse } from "./request";

/** Which providers the server has its own key for (yes or no, never the key); all "no" if it can't be asked. */
export function fetchServerKeyStatus(): Promise<EnvKeyAvailability> {
  return orElse(checkEnvKeyAvailability, NO_KEYS);
}
