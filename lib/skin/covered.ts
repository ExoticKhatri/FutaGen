/** Special traits that are about the skin. The skin modifier covers them, so the Special list leaves them out. */
const COVERED: ReadonlySet<string> = new Set([
  "Scales",
  "Tattoo",
  "Fur Patches",
  "Markings",
  "Freckles",
  "Scars",
  "Glowing Veins",
  "Crystal Growth",
  "Living Tattoo",
  "Bioluminescent Veins",
  "Molten Cracks",
]);

export const notCoveredBySkin = (title: string): boolean => !COVERED.has(title);
