import "server-only";

/** What may come in from outside as an image id or a page cursor. Both end up in storage requests. */

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Cloudinary cursors are opaque URL-safe tokens. */
export const CURSOR_PATTERN = /^[A-Za-z0-9_-]{1,512}$/;
