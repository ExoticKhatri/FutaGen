"use client";

/**
 * Sandbox for the body system. Uses the real modules (lib/body, BodyPanel), so
 * it can never drift from the app; it shows the body section exactly as the
 * semi prompt carries it. Not part of the generator.
 */

import { useState } from "react";
import BodyPanel from "@/components/controls/body/BodyPanel";
import { DEFAULT_BODY, deriveMetrics, type BodyControl, type BodyValues } from "@/lib/body/model";
import { buildBodySection } from "@/lib/body/prompt";
import { rollBody } from "@/lib/body/roll";
import { encodeBody } from "@/lib/body/seed";

export default function BodySandboxPage() {
  const [body, setBody] = useState<BodyValues>(DEFAULT_BODY);
  const [locked, setLocked] = useState<ReadonlySet<BodyControl>>(new Set());
  const metrics = deriveMetrics(body);

  const toggleLock = (control: BodyControl) =>
    setLocked((prev) => {
      const next = new Set(prev);
      if (next.has(control)) {
        next.delete(control);
      } else {
        next.add(control);
      }
      return next;
    });

  return (
    <div className="min-h-dvh bg-background p-4 text-foreground md:p-8">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2 lg:items-start">
        <BodyPanel
          body={body}
          metrics={metrics}
          onChange={(patch) => setBody((prev) => ({ ...prev, ...patch }))}
          locked={locked}
          onToggleLock={toggleLock}
          onReroll={() => setBody(rollBody(body, locked))}
        />
        <section className="space-y-2 rounded-2xl border border-accent/20 bg-accent/5 p-5">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/90">
            Body section of the prompt · seed block {encodeBody(body)}
          </h2>
          <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-foreground/80">
            {buildBodySection(body, metrics)}
          </pre>
        </section>
      </div>
    </div>
  );
}
