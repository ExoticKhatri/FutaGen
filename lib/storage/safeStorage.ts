/**
 * Browser storage for things that are nice to remember. Storage can be unavailable (private mode, blocked,
 * full); then nothing is remembered and the app carries on, so none of these throw. Anything whose loss
 * the user must hear about (API keys, settings) writes to storage directly instead.
 */

/** `localStorage` outlives a visit; `sessionStorage` belongs to one browser tab. */
type StorageArea = "localStorage" | "sessionStorage";

export function readStored(key: string, area: StorageArea = "localStorage"): string | null {
  try {
    return window[area].getItem(key);
  } catch {
    return null;
  }
}

/** The stored JSON value, or null when there is none or it is damaged. Check its shape before using it. */
export function readStoredJson(key: string, area?: StorageArea): unknown {
  try {
    return JSON.parse(readStored(key, area) ?? "null");
  } catch {
    return null;
  }
}

export function writeStored(key: string, value: string, area: StorageArea = "localStorage"): void {
  try {
    window[area].setItem(key, value);
  } catch {
    // not remembered; see above
  }
}

export function removeStored(key: string, area: StorageArea = "localStorage"): void {
  try {
    window[area].removeItem(key);
  } catch {
    // nothing was remembered; see above
  }
}
