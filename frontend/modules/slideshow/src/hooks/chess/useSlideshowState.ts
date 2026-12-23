"use client";

import { useCallback, useRef, useState } from "react";

export interface SlideshowJob {
  jobId: string;
  status: "pending" | "processing" | "completed" | "error";
  progress: {
    step: string;
    percent: number;
    current?: number;
    total?: number;
    file?: string;
  };
  error?: string;
  result?: {
    video_path: string;
    video_view_url?: string;
    video_download_path?: string;
    duration: number;
    metadata: Record<string, unknown>;
    images?: Array<{
      id: string;
      filename: string;
      theme: string;
      confidence: number;
      all_probs?: Record<string, number>;
      cluster_id?: number;
      drive_url?: string;
    }>;
    clusters?: Record<string, { pic_ids: string[]; weight: number }>;
    cluster_probs?: Record<string, Record<string, number>>;
    picture_probs?: Record<string, Record<string, number>>;
  };
}

export interface SlideshowFormData {
  videoTitle: string;
  folderUrl: string;
  themes: string[];
  confidenceThreshold: number;
  durationPerImage: number;
}

interface SlideshowApiStatus {
  job_id: string;
  status: "pending" | "processing" | "completed" | "error";
  progress: {
    step: string;
    percent: number;
    current?: number;
    total?: number;
    file?: string;
  };
  message?: string;
}

const mapStatus = (api: SlideshowApiStatus): SlideshowJob => ({
  jobId: api.job_id,
  status: api.status,
  progress: api.progress,
  error: api.message,
});

/** The slideshow service. Locally it always is the one on this machine. */
function getBase() {
  const local = typeof window !== "undefined" && ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
  if (local) return "http://localhost:8000";
  return process.env.NEXT_PUBLIC_BACKEND_URL ?? "";
}

export async function cancelJobApi(jobId: string) {
  const response = await fetch(`${getBase()}/api/chess/slideshow/cancel/${jobId}`, { method: "POST" });
  if (!response.ok) throw new Error("Cancel failed");
}

async function getResult(jobId: string) {
  const response = await fetch(`${getBase()}/api/chess/slideshow/result/${jobId}?t=${Date.now()}`, { cache: "no-store" });
  if (!response.ok) throw new Error("Result not ready");
  return response.json();
}

export function useSlideshowState() {
  const [currentJob, setCurrentJob] = useState<SlideshowJob | null>(null);
  const currentJobRef = useRef<SlideshowJob | null>(null);
  const pollingRef = useRef(false);

  const updateCurrentJob = useCallback((job: SlideshowJob | null) => {
    currentJobRef.current = job;
    setCurrentJob(job);
  }, []);

  const startJob = useCallback(async (data: SlideshowFormData) => {
    const response = await fetch(`${getBase()}/api/chess/slideshow/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        video_title: data.videoTitle,
        drive_folder_url: data.folderUrl,
        themes: data.themes,
        confidence_threshold: data.confidenceThreshold,
        duration_per_image: data.durationPerImage,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      // An empty message makes the form show its own, translated text.
      throw new Error(typeof error.detail === "string" ? error.detail : "");
    }

    const job = mapStatus(await response.json());
    updateCurrentJob(job);
    return job;
  }, [updateCurrentJob]);

  const pollStatus = useCallback(
    async (jobId: string) => {
      if (pollingRef.current) return currentJobRef.current;
      pollingRef.current = true;
      try {
        const response = await fetch(`${getBase()}/api/chess/slideshow/status/${jobId}?t=${Date.now()}`, {
          cache: "no-store",
        });
        let next: SlideshowJob;
        if (response.status === 404) {
          // The service restarted or the job is too old.
          next = { jobId, status: "error", progress: { step: "error", percent: 0 }, error: "jobNotFound" };
        } else if (!response.ok) {
          return currentJobRef.current;
        } else {
          next = mapStatus(await response.json());
          if (next.status === "completed") {
            next = { ...next, result: await getResult(jobId).catch(() => undefined) };
          }
        }
        // A late answer must not bring back a job that was reset.
        if (currentJobRef.current?.jobId === jobId) updateCurrentJob(next);
        return next;
      } catch {
        // Network hiccup: keep the state, the next poll tries again.
        return currentJobRef.current;
      } finally {
        pollingRef.current = false;
      }
    },
    [updateCurrentJob],
  );

  const reset = useCallback(() => updateCurrentJob(null), [updateCurrentJob]);

  return { currentJob, startJob, pollStatus, reset };
}
