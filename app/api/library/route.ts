import type { NextRequest } from "next/server";
import { readLibraryPage } from "@/lib/library/server/read";
import { respond } from "@/lib/library/server/respond";

/**
 * Reading the library is a plain request, not a server action: actions run one at a time, so the
 * library would wait for a running image generation to finish.
 */
export async function GET(request: NextRequest): Promise<Response> {
  return respond(await readLibraryPage(request.nextUrl.searchParams.get("cursor")));
}
