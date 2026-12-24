/** Small text helpers shared by the hair concept's prompt and UI. */

export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export const isText = (s: string | null): s is string => s !== null;

export const joinAnd = (items: readonly string[]): string =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
