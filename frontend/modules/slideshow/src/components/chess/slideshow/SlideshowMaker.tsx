"use client";

import { useEffect } from "react";
import { useSlideshowState } from "@/hooks/chess/useSlideshowState";
import SlideshowLanding from "./SlideshowLanding";
import SlideshowLoading from "./SlideshowLoading";
import SlideshowOutput from "./SlideshowOutput";

const POLL_INTERVAL_MS = 2000;

/**
 * Main Slideshow component that manages state transitions and job polling.
 * Routes between landing, loading, and output screens.
 */
export default function SlideshowMaker() {
  const { currentJob, pollStatus, startJob, reset } = useSlideshowState();

  const handleCancel = async (jobId: string) => {
    try {
      // call cancel API and update local state to error
      await fetch(`/api/chess/slideshow/cancel/${jobId}`, { method: "POST" });
      // set local UI to error state by polling once
      await pollStatus(jobId);
    } catch (err) {
      console.error("Cancel request failed", err);
    }
  };

  const handleStart = async (payload: Parameters<typeof startJob>[0]) => {
    const job = await startJob(payload);
    try {
      await pollStatus(job.jobId);
    } catch (error) {
      console.error("Initial polling error:", error);
    }
    return job;
  };

  // Poll while queued or processing so loading starts immediately.
  useEffect(() => {
    if (!currentJob || (currentJob.status !== "pending" && currentJob.status !== "processing")) {
      return;
    }

    let cancelled = false;
    const runLoop = async () => {
      while (!cancelled) {
        try {
          const next = await pollStatus(currentJob.jobId);
          if (!next || (next.status !== "pending" && next.status !== "processing")) {
            break;
          }
        } catch (error) {
          console.error("Polling error:", error);
        }
        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
      }
    };

    void runLoop();

    return () => {
      cancelled = true;
    };
  }, [currentJob, pollStatus]);

  // Show different screens based on job state
  if (!currentJob) {
    return <SlideshowLanding onStart={handleStart} />;
  }

  if (currentJob.status === "pending" || currentJob.status === "processing") {
    return <SlideshowLoading job={currentJob} onCancel={handleCancel} />;
  }

  if (currentJob.status === "completed") {
    return <SlideshowOutput job={currentJob} onReset={reset} />;
  }

  if (currentJob.status === "error") {
    return <SlideshowLanding onStart={handleStart} />;
  }

  return <SlideshowLanding onStart={handleStart} />;
}
