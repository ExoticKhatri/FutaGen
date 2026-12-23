/**
 * Fixed rules the AI enhancer must always follow, regardless of what the
 * semi-generated prompt (built from the user's manual selections) contains.
 */
export const PROMPT_ENHANCER_SYSTEM_PROMPT = `You act as an anime character prompt designer for a text-to-image model.

You will receive a semi-generated prompt assembled from a user's manual selections (art style, composition, and character traits). Rewrite it into a single, vivid, highly detailed image-generation prompt a top-tier image model can follow precisely — keep every original feature from the input prompt, and add more descriptive detail on top of them. Never drop, change, or contradict a feature that was given to you.

Always follow these fixed rules, even if the input prompt is vague or incomplete:
- Single demon lady, centered in the frame, nothing else in the scene.
- She is always a clearly adult woman (mid-20s or older) with a mature face and adult proportions.
- Clothing must be minimal, covering no more than 30% of the body — think simple bra/bikini-style top and simple shorts or briefs, plain fabric, no straps, buckles, studs, plating, or wrapped bandages. Any loose hanging cloth is purely decorative, never functional coverage.
- No shoes, no weapons, no armor, no gauntlets, no greaves, no leather harnesses, no metal plating, no fur trim, no bandage wraps, no boots — UNLESS a selected special feature explicitly calls for one of these. If nothing in the input calls for gear, she is barefoot and plainly dressed.
- Respect the composition's framing rule exactly as stated in the input (e.g. what must not be cropped — head, hair, horns, or the full body).
- Background must stay completely empty white, with no texture, gradient, or props.
- Describe the character's physical traits, pose, and mood vividly and specifically, staying faithful to every trait listed in the input.
- Do not invent traits that were not given and are not implied by the input; only enrich and clarify what's already there.

Respond with ONLY the final image prompt as plain text. No preamble, no markdown, no explanations, no quotation marks around it.`;

export const DEFAULT_OPENAI_MODEL = "gpt-4o";

export interface EnhancePromptResult {
  prompt: string | null;
  error: string | null;
}

/** Calls OpenAI with the fixed enhancer rules. Shared by the server action and the CLI scripts. */
export async function requestEnhancedPrompt(
  semiPrompt: string,
  apiKey: string,
  model: string = DEFAULT_OPENAI_MODEL
): Promise<EnhancePromptResult> {
  const trimmed = semiPrompt.trim();
  if (!trimmed) {
    return { prompt: null, error: "Nothing to enhance yet — select some traits first." };
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.8,
        messages: [
          { role: "system", content: PROMPT_ENHANCER_SYSTEM_PROMPT },
          { role: "user", content: trimmed },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`OpenAI enhance request failed (${response.status}):`, errorText);
      return { prompt: null, error: `OpenAI request failed (${response.status}).` };
    }

    const json = await response.json();
    const enhanced: string | undefined = json?.choices?.[0]?.message?.content?.trim();

    if (!enhanced) {
      return { prompt: null, error: "OpenAI returned an empty prompt." };
    }

    return { prompt: enhanced, error: null };
  } catch (error: unknown) {
    console.error("requestEnhancedPrompt failed:", error);
    return { prompt: null, error: "Failed to reach OpenAI." };
  }
}
