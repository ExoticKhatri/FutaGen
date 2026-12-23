"use server";

export interface EnvKeyAvailability {
  openai: boolean;
  gemini: boolean;
}

/** Reports only whether server env keys are configured — never their values. */
export async function checkEnvKeyAvailability(): Promise<EnvKeyAvailability> {
  return {
    openai: Boolean(process.env.OPENAI_API_KEY?.trim()),
    gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
  };
}
