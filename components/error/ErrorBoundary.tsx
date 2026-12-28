"use client";

import { useState, type ReactNode } from "react";
import { catchError, type ErrorInfo } from "next/error";
import Empty from "@/components/ui/display/Empty";
import Note from "@/components/ui/display/Note";
import { TEXT_BUTTON, TOUCH_TARGET } from "@/utils/buttons";

const MESSAGE = "Something went wrong here.";
const BUTTON = `${TEXT_BUTTON} ${TOUCH_TARGET}`;

interface FallbackProps {
  retried: boolean;
  onRetry: () => void;
  onClose?: () => void;
}

function Fallback({ retried, onRetry, onClose }: FallbackProps, { reset }: ErrorInfo) {
  const actions = (
    <div className="flex flex-wrap justify-center gap-2">
      <button
        type="button"
        onClick={() => {
          onRetry();
          reset();
        }}
        className={BUTTON}
      >
        Try again
      </button>
      {/* Code that failed to download stays failed until the page is loaded again. */}
      {retried && (
        <button type="button" onClick={() => window.location.reload()} className={BUTTON}>
          Reload page
        </button>
      )}
      {onClose && (
        <button type="button" onClick={onClose} className={BUTTON}>
          Close
        </button>
      )}
    </div>
  );
  if (!onClose) {
    return (
      <Empty danger action={actions}>
        {MESSAGE}
      </Empty>
    );
  }
  return (
    <div className="fixed inset-x-4 top-1/3 z-50 mx-auto max-w-sm space-y-3 rounded-2xl border border-border bg-surface p-5 text-center shadow-2xl shadow-black/60">
      <Note danger>{MESSAGE}</Note>
      {actions}
    </div>
  );
}

const CatchError = catchError(Fallback);

interface ErrorBoundaryProps {
  children: ReactNode;
  /** For something that opens over the page: the message floats and can be closed. */
  onClose?: () => void;
}

/** Keeps a render error inside one part of the page, so everything around it keeps its state. */
export default function ErrorBoundary({ children, onClose }: ErrorBoundaryProps) {
  // Kept out here because the message itself is removed on every retry.
  const [retried, setRetried] = useState(false);
  return (
    <CatchError retried={retried} onRetry={() => setRetried(true)} onClose={onClose}>
      {children}
    </CatchError>
  );
}
