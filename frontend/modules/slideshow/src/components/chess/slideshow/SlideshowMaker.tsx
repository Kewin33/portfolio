"use client";

import { useEffect } from "react";
import { cancelJobApi, useSlideshowState } from "@/hooks/chess/useSlideshowState";
import SlideshowLanding from "./SlideshowLanding";
import SlideshowLoading from "./SlideshowLoading";
import SlideshowOutput from "./SlideshowOutput";

const POLL_INTERVAL_MS = 3000;

/**
 * Main Slideshow component that manages state transitions and job polling.
 * Routes between landing, loading, and output screens.
 */
export default function SlideshowMaker() {
  const { currentJob, pollStatus, startJob, reset } = useSlideshowState();

  const handleCancel = async (jobId: string) => {
    // If this fails, the progress screen simply stays and polling goes on.
    await cancelJobApi(jobId).catch(() => {});
    await pollStatus(jobId);
  };

  const handleStart = async (payload: Parameters<typeof startJob>[0]) => {
    const job = await startJob(payload);
    await pollStatus(job.jobId);
  };

  // Poll while queued or processing so loading starts immediately.
  useEffect(() => {
    if (!currentJob || (currentJob.status !== "pending" && currentJob.status !== "processing")) {
      return;
    }

    let cancelled = false;
    const runLoop = async () => {
      while (!cancelled) {
        const next = await pollStatus(currentJob.jobId);
        if (next && next.status !== "pending" && next.status !== "processing") break;
        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
      }
    };

    void runLoop();

    return () => {
      cancelled = true;
    };
  }, [currentJob, pollStatus]);

  // Show different screens based on job state
  if (currentJob?.status === "pending" || currentJob?.status === "processing") {
    return <SlideshowLoading job={currentJob} onCancel={handleCancel} />;
  }

  if (currentJob?.status === "completed") {
    return <SlideshowOutput job={currentJob} onReset={reset} />;
  }

  return <SlideshowLanding onStart={handleStart} jobError={currentJob?.error} />;
}
