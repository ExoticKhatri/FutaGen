import "server-only";
import { createHash } from "node:crypto";
import type { CloudinaryConfig } from "./config";

/** Cloudinary signs the alphabetically sorted `k=v&k=v` string with the secret appended (SHA-1). */
export function signParams(params: Record<string, string | number>, apiSecret: string): string {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");
  return createHash("sha1").update(toSign + apiSecret).digest("hex");
}

export function basicAuthHeader({ apiKey, apiSecret }: CloudinaryConfig): string {
  return `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`;
}

/** Context values are `key=value|key=value`; `=` and `|` inside a value must be escaped. */
export function encodeContext(fields: Record<string, string>): string {
  const escape = (text: string) => text.replace(/([=|\\])/g, "\\$1");
  return Object.entries(fields)
    .map(([key, value]) => `${key}=${escape(value)}`)
    .join("|");
}
