"use client";

import PageError from "@/components/error/PageError";
import "./globals.css";

interface GlobalErrorProps {
  /** Whatever was thrown; not shown, because it can hold private details. */
  error: unknown;
  retry: () => void;
}

/** For a crash in the root layout itself. It replaces that layout, so it brings its own document, title and styles. */
export default function GlobalError({ retry }: GlobalErrorProps) {
  return (
    <html lang="en">
      <body>
        <title>futagen</title>
        <PageError onRetry={retry} />
      </body>
    </html>
  );
}
