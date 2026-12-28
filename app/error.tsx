"use client";

import PageError from "@/components/error/PageError";

interface ErrorRouteProps {
  /** Whatever was thrown; not shown, because it can hold private details. */
  error: unknown;
  retry: () => void;
}

/** Next's error route: it has to live here, the screen itself is in components/error. */
export default function ErrorRoute({ retry }: ErrorRouteProps) {
  return <PageError onRetry={retry} />;
}
