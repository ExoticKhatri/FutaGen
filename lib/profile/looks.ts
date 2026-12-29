import { TRAIT_LIBRARY } from "@/data/demonlady";
import { describeBody } from "@/lib/body/prompt";
import { CHARACTER_INDEX } from "@/lib/seed/config";
import { isCompleteSeed } from "@/lib/seed/normalize";
import { buildRerollSeed } from "@/lib/seed/reroll";
import { readBody } from "@/lib/seed/seedEngine";
import { resolveTraits } from "@/lib/seed/traits";
import { describeSeedSkin, skinBlock, writeSkin } from "@/lib/skin/character";
import { rollSkin } from "@/lib/skin/roll";
import { decodeSkin } from "@/lib/skin/seed";
import type { LabelledRow } from "@/types/row";

/** Any fixed seed: the page has to start with the same demon on the server and in the browser. */
export const DEFAULT_SEED = "30I9AKQ21P4NPIM0UDTDH0GGDZ5JNPI2IU9EQI5XF";

/** The same seeds the generator on /her uses, so these looks can become her pictures later. */
export function randomSeed(): string {
  const seed = buildRerollSeed("", { cats: new Set(), specialSlots: new Set(), body: new Set() });
  return writeSkin(seed, rollSkin(decodeSkin(skinBlock(seed)), new Set()));
}

/** Checks a seed that came from the browser. */
export const isSeed = (value: unknown): value is string => typeof value === "string" && /^[0-9A-Z]+$/.test(value) && isCompleteSeed(value);

/** Colour codes and scores say nothing about what a body can do. */
const plainSkin = (seed: string): string =>
  describeSeedSkin(seed, CHARACTER_INDEX)
    .replace(/ #[0-9A-F]{6}/gi, "")
    .replace(/ · uncanny \d+/, "");

/** The words of a measurement without its numbers: "Small (2/6)" is small. */
const plainMeasure = (value: string): string => value.split(" · ")[0].replace(/ \(.*\)$/, "");

/** Everything her seed says about her, in words: her looks, her body, and how she likes to dress and pose. */
export function describeLooks(seed: string): readonly LabelledRow[] {
  const { hair, horns, special, outfit, pose } = resolveTraits(seed, TRAIT_LIBRARY, CHARACTER_INDEX).titles;
  const text = (title: string | string[] | undefined): string => [title ?? []].flat().filter(Boolean).join(", ");
  const body = describeBody(readBody(seed, CHARACTER_INDEX));
  const rows: [string, string][] = [
    ["Special", text(special)],
    ["Hair", text(hair)],
    ["Horns", text(horns)],
    ["Skin", plainSkin(seed)],
    // Her height keeps its number, since she brags with it.
    ...body.map(([label, value]): [string, string] => [label, label === "Height" ? value : plainMeasure(value)]),
    ["Usual clothes", text(outfit)],
    ["Usual pose", text(pose)],
  ];
  return rows.filter(([, value]) => value);
}
