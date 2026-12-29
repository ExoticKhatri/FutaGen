import type { NextRequest } from "next/server";
import { readProfiles } from "@/lib/dating/server/read";
import { respond } from "@/lib/library/server/respond";

/** A plain request rather than a server action, so the feed never waits for a running generation. */
export async function GET(request: NextRequest): Promise<Response> {
  return respond(await readProfiles(request.nextUrl.searchParams.get("cursor")));
}
