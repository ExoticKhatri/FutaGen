import { readLibraryRecord } from "@/lib/library/server/read";
import { removeLibraryEntry } from "@/lib/library/server/remove";
import { KEEP_IN_BROWSER, respond } from "@/lib/library/server/respond";

interface Context {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: Context): Promise<Response> {
  return respond(await readLibraryRecord((await params).id), KEEP_IN_BROWSER);
}

/** Takes `{ "pin": "…" }`. Another site can't send this: browsers ask first for DELETE, and nothing here allows it. */
export async function DELETE(request: Request, { params }: Context): Promise<Response> {
  const body: unknown = await request.json().catch(() => null);
  const pin = typeof body === "object" && body !== null && "pin" in body ? body.pin : undefined;
  return respond(await removeLibraryEntry((await params).id, pin));
}
