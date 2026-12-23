"use client";

import { useState } from "react";
import type { SlideshowJob } from "@/hooks/chess/useSlideshowState";

interface SlideshowDebugPanelProps {
  job: SlideshowJob;
}

export default function SlideshowDebugPanel({ job }: SlideshowDebugPanelProps) {
  const [open, setOpen] = useState(false);

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  const payload = {
    jobId: job.jobId,
    status: job.status,
    progress: job.progress,
    error: job.error,
    debug: job.debug,
    result: job.result ?? null,
    // expose the ML artifacts for easier verification
    clusters: (job.result as any)?.clusters ?? null,
    cluster_probs: (job.result as any)?.cluster_probs ?? null,
    picture_probs: (job.result as any)?.picture_probs ?? null,
  };

  return (
    <div className="mt-4 rounded-md border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/40">
      <button
        type="button"
        className="w-full px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
        onClick={() => setOpen((value) => !value)}
      >
        Slideshow Debug Panel {open ? "-" : "+"}
      </button>
      {open ? (
        <pre className="max-h-72 overflow-auto px-3 pb-3 text-[11px] leading-5 text-slate-700 dark:text-slate-200 whitespace-pre-wrap break-words">
          {JSON.stringify(payload, null, 2)}
        </pre>
      ) : null}
    </div>
  );
}
