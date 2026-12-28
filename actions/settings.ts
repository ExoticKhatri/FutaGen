"use server";

import type { EnvKeyAvailability } from "@/lib/settings/providers";
import { serverKeyAvailability } from "@/lib/ai/keys";

/** Reports only whether server env keys are configured — never their values. */
export async function checkEnvKeyAvailability(): Promise<EnvKeyAvailability> {
  return serverKeyAvailability();
}
