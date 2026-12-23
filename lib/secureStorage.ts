/**
 * Encrypts small secrets (API keys) before they touch localStorage.
 *
 * This uses a per-browser-profile AES-GCM key that itself lives in
 * localStorage, so it protects against casually reading the stored value
 * (devtools "Application" tab at a glance, a careless screen share, a
 * synced-storage leak) — not against someone with full script execution on
 * this origin, since the decryption key is reachable from here too. That's
 * the ceiling for any client-side-only encryption; there is no server to
 * hold the key instead.
 */

const DEVICE_KEY_STORAGE_KEY = "futagen:device_key";

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return window.btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getDeviceKey(): Promise<CryptoKey> {
  let rawKeyB64 = window.localStorage.getItem(DEVICE_KEY_STORAGE_KEY);

  if (!rawKeyB64) {
    const rawKey = window.crypto.getRandomValues(new Uint8Array(32));
    rawKeyB64 = bytesToBase64(rawKey);
    window.localStorage.setItem(DEVICE_KEY_STORAGE_KEY, rawKeyB64);
  }

  return window.crypto.subtle.importKey("raw", base64ToBytes(rawKeyB64), "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}

/** Encrypts `plaintext` into a single `iv:ciphertext` base64 string, safe to store as-is. */
export async function encryptSecret(plaintext: string): Promise<string> {
  if (!plaintext) return "";

  const key = await getDeviceKey();
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  const ciphertext = await window.crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);

  return `${bytesToBase64(iv)}:${bytesToBase64(new Uint8Array(ciphertext))}`;
}

/** Reverses encryptSecret. Returns "" if the payload is empty, malformed, or fails to decrypt. */
export async function decryptSecret(payload: string | null): Promise<string> {
  if (!payload) return "";

  const [ivB64, dataB64] = payload.split(":");
  if (!ivB64 || !dataB64) return "";

  try {
    const key = await getDeviceKey();
    const iv = base64ToBytes(ivB64);
    const data = base64ToBytes(dataB64);
    const plainBuf = await window.crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
    return new TextDecoder().decode(plainBuf);
  } catch {
    return "";
  }
}

/** Encrypts `value` and writes it to localStorage under `storageKey` (removes the entry when empty). */
export async function saveEncryptedItem(storageKey: string, value: string): Promise<void> {
  if (!value) {
    window.localStorage.removeItem(storageKey);
    return;
  }
  window.localStorage.setItem(storageKey, await encryptSecret(value));
}

/** Reads and decrypts the value stored under `storageKey`; "" if absent or undecryptable. */
export async function loadEncryptedItem(storageKey: string): Promise<string> {
  return decryptSecret(window.localStorage.getItem(storageKey));
}
