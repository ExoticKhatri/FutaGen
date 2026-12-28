"use client";

import Link from "next/link";
import { ArrowLeft, HeartCrack } from "lucide-react";
import ErrorBoundary from "@/components/error/ErrorBoundary";
import Empty from "@/components/ui/display/Empty";
import { useProfiles } from "@/hooks/dating/useProfiles";
import { TEXT_BUTTON, TOUCH_TARGET } from "@/utils/buttons";
import { FEED_FRAME } from "./frame";
import ProfileFeed from "./ProfileFeed";

function Feed() {
  const { result, retry } = useProfiles();

  if (!result) {
    return (
      <div role="status" className={`${FEED_FRAME} animate-pulse bg-surface`}>
        <span className="sr-only">Loading profiles</span>
      </div>
    );
  }
  if (result.profiles.length > 0) return <ProfileFeed profiles={result.profiles} />;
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
      {result.error ?? "Nobody here yet. Generate some demons first."}
    </Empty>
  );
}

/** The dating page. */
export default function DiscoverView() {
  return (
    <main className="relative flex h-dvh items-center justify-center overflow-hidden bg-background">
      <Link
        href="/her"
        aria-label="Back to the generator"
        title="Back to the generator"
        className="absolute left-3 top-6 z-10 flex size-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white/85 outline-none backdrop-blur-md transition-colors hover:border-accent/50 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent/60 md:left-6"
      >
        <ArrowLeft size={18} />
      </Link>
      <ErrorBoundary>
        <Feed />
      </ErrorBoundary>
    </main>
  );
}
