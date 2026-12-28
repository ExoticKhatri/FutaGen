import "server-only";
import { scryptSync, timingSafeEqual } from "node:crypto";

// The PIN itself is stored nowhere: the environment holds `scrypt:<salt hex>:<hash hex>`.

const MAX_WRONG_TRIES = 5;
const LOCK_MS = 15 * 60_000;
const PIN_PATTERN = /^\d{4,32}$/;

export type PinCheck = "ok" | "wrong" | "locked" | "unconfigured";

function matches(pin: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  if (expected.length === 0) return false;
  return timingSafeEqual(scryptSync(pin, Buffer.from(salt, "hex"), expected.length), expected);
}

/**
 * Checks a PIN against its stored hash and locks out guessing. The count lives in this server process,
 * so it resets on a restart and is not shared between instances.
 */
export function createPinGuard(now: () => number = Date.now) {
  let wrongTries = 0;
  let lockedUntil = 0;

  return (pin: unknown, stored: string | undefined): PinCheck => {
    // With nothing configured, nothing may be deleted.
    if (!stored) return "unconfigured";
    if (now() < lockedUntil) return "locked";
    if (typeof pin === "string" && PIN_PATTERN.test(pin) && matches(pin, stored)) {
      wrongTries = 0;
      return "ok";
    }
    wrongTries += 1;
    if (wrongTries >= MAX_WRONG_TRIES) {
      wrongTries = 0;
      lockedUntil = now() + LOCK_MS;
    }
    return "wrong";
  };
}

export const checkDeletePin = createPinGuard();
