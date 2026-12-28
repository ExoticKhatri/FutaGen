/** Narrows a value of unknown shape, such as parsed JSON, to a plain object whose fields can be checked. */
export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
