export type Random = () => number;

/** A shuffled copy. */
export function shuffled<T>(items: readonly T[], random: Random): T[] {
  const left = [...items];
  // Fisher-Yates, on the copy.
  for (let i = left.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [left[i], left[j]] = [left[j], left[i]];
  }
  return left;
}
