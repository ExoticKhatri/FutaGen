import "server-only";
import { createPageCache } from "@/lib/library/server/pageCache";
import type { DatingProfile } from "@/types/dating";

export interface ProfilePage {
  profiles: DatingProfile[];
  nextCursor: string | null;
}

// Next can load this file once for the routes and once for the actions; both must share one cache.
const shared = globalThis as typeof globalThis & { futagenProfilePages?: ReturnType<typeof createPageCache<ProfilePage>> };
export const profilePageCache = (shared.futagenProfilePages ??= createPageCache<ProfilePage>());
