import "server-only";

const REASONS: Record<number, string> = {
  401: "Cloudinary rejected the server's credentials.",
  403: "Cloudinary rejected the server's credentials.",
  404: "Not found in Cloudinary.",
  420: "Cloudinary's rate limit is reached. Try again later.",
  429: "Cloudinary's rate limit is reached. Try again later.",
};

/** The failures a caller answers in its own way. */
type StorageErrorKind = "missing" | "expired_cursor" | "outage" | "other";

/** A storage failure: `reason` may be shown to anyone, the message is for the server log only. */
export class StorageError extends Error {
  constructor(
    readonly reason: string,
    detail: string = reason,
    readonly kind: StorageErrorKind = "other"
  ) {
    super(detail);
    this.name = "StorageError";
  }
}

/** The error for a Cloudinary answer that was not a success. */
export function storageHttpError(status: number, detail: string | undefined): StorageError {
  const reason = /file size too large/i.test(detail ?? "")
    ? "The image is too large for the Cloudinary plan."
    : (REASONS[status] ?? "Cloudinary couldn't do this right now.");
  return new StorageError(reason, `${status}: ${detail ?? "no details"}`, status >= 500 ? "outage" : "other");
}

/** A short outage or a lost connection, so the same request may well work a moment later. */
export const isBrief = (error: unknown): boolean =>
  error instanceof TypeError || (error instanceof StorageError && error.kind === "outage");

/** The part of a storage failure that is fit to show. */
function storageReason(error: unknown): string {
  if (error instanceof StorageError) return error.reason;
  if (error instanceof Error && error.name === "TimeoutError") return "Cloudinary took too long to answer.";
  return "Couldn't reach Cloudinary.";
}

/** Keeps the details of a storage failure in the server log and returns what may be shown. */
export function reportStorageError(action: string, error: unknown): string {
  console.error(`${action} failed:`, error instanceof Error ? error.message : "Unknown error");
  return storageReason(error);
}
