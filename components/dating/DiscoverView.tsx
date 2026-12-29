"use client";

import Link from "next/link";
import { HeartCrack, Wand2 } from "lucide-react";
import ErrorBoundary from "@/components/error/ErrorBoundary";
import Empty from "@/components/ui/display/Empty";
import { useProfiles } from "@/hooks/dating/useProfiles";
import { TEXT_BUTTON, TOUCH_TARGET } from "@/utils/buttons";
import { CAPS_LABEL } from "@/utils/labels";
import { FEED_FRAME, GLASS_BUTTON } from "./frame";
import ProfileFeed from "./ProfileFeed";

function Feed() {
  const { result, retry, loadMore } = useProfiles();

  if (!result) {
    return (
      <div role="status" className={`${FEED_FRAME} flex animate-pulse flex-col justify-end gap-3 bg-surface p-5`}>
        <span className="h-9 w-40 rounded-lg bg-white/10" />
        <span className="h-6 w-56 rounded-full bg-white/5" />
        <span className="h-12 w-full rounded-lg bg-white/5" />
        <span className="sr-only">Loading profiles</span>
      </div>
    );
  }
  if (result.profiles.length > 0) {
    // A new demon on top starts the feed from her.
    return <ProfileFeed key={result.profiles[0].id} profiles={result.profiles} onNearEnd={loadMore} />;
  }
  return (
    <Empty
      danger={!!result.error}
      icon={result.error ? undefined : <HeartCrack size={18} />}
      action={
        <button type="button" onClick={retry} className={`${TEXT_BUTTON} ${TOUCH_TARGET}`}>
          Try again
        </button>
      }
    >
      {result.error ?? "Nobody here yet. Generate a demon in Profile mode and she shows up here."}
    </Empty>
  );
}

/** The dating feed, with the way to the generator in the corner, where it stays off her face. */
export default function DiscoverView() {
  return (
    <main className="relative flex h-dvh items-center justify-center overflow-hidden bg-background">
      <h1 className="sr-only">futagen</h1>
      <Link
        href="/her"
        aria-label="Generate"
        className={`${CAPS_LABEL} ${GLASS_BUTTON} absolute right-3 top-7 z-10 flex size-11 gap-2 roomy:right-6 roomy:top-6 lg:w-auto lg:px-4`}
      >
        <Wand2 size={16} />
        <span className="hidden lg:inline">Generate</span>
      </Link>
      <ErrorBoundary>
        <Feed />
      </ErrorBoundary>
    </main>
  );
}
