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
  debug?: {
    lastPollAt?: string;
    base?: string;
    pollCount?: number;
    lastError?: string;
  };
  error?: string;
  result?: {
    video_path: string;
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

const mapStatus = (api: SlideshowApiStatus, debug?: SlideshowJob["debug"]): SlideshowJob => ({
  jobId: api.job_id,
  status: api.status,
  progress: api.progress,
  error: api.message,
  debug,
});

export function useSlideshowState() {
  const [currentJob, setCurrentJob] = useState<SlideshowJob | null>(null);
  const currentJobRef = useRef<SlideshowJob | null>(null);
  const [formData, setFormData] = useState<SlideshowFormData>({
    videoTitle: "",
    folderUrl: "",
    themes: [],
    confidenceThreshold: 0.3,
    durationPerImage: 3,
  });
  const [pollCount, setPollCount] = useState(0);
  const pollCountRef = useRef(0);
  const pollingRef = useRef(false);
  const autoPollingRef = useRef(false);

  const updateCurrentJob = useCallback((job: SlideshowJob | null) => {
    currentJobRef.current = job;
    setCurrentJob(job);
  }, []);

  const bumpPollCount = useCallback(() => {
    pollCountRef.current += 1;
    setPollCount(pollCountRef.current);
    return pollCountRef.current;
  }, []);

  const getBase = () => {
    let base = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";
    if (typeof window !== "undefined") {
      const isLocal =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "::1";
      // In local development, force local backend even if env var is set.
      if (isLocal) {
        return "http://localhost:8000";
      }
      if (!base && process.env.NODE_ENV === "development") {
        base = "http://localhost:8000";
      }
    }
    return base;
  };

  const getResult = useCallback(async (jobId: string) => {
    const base = getBase();
    console.debug("[slideshow] getResult request", { jobId, base });
    const response = await fetch(`${base}/api/chess/slideshow/result/${jobId}?t=${Date.now()}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      console.debug("[slideshow] getResult failed", { jobId, status: response.status });
      throw new Error("Result not ready");
    }
    const payload = await response.json();
    console.debug("[slideshow] getResult success", { jobId, payload });
    return payload;
  }, []);

  const startJob = useCallback(async (data: SlideshowFormData) => {
    const base = getBase();
    console.debug("[slideshow] startJob request", { base, data });
    const response = await fetch(`${base}/api/chess/slideshow/generate`, {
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
      const error = await response.json();
      console.debug("[slideshow] startJob failed", { status: response.status, error });
      throw new Error(error.detail || "Failed to start job");
    }

    const api: SlideshowApiStatus = await response.json();
    console.debug("[slideshow] startJob success", { api });
    pollCountRef.current = 0;
    setPollCount(0);
    const job = mapStatus(api, { lastPollAt: new Date().toISOString(), base, pollCount: 0 });
    updateCurrentJob(job);
    setFormData(data);
    return job;
  }, [updateCurrentJob]);

  const pollStatus = useCallback(
    async (jobId: string) => {
      if (pollingRef.current) {
        return currentJobRef.current ?? {
          jobId,
          status: "pending",
          progress: { step: "queued", percent: 0 },
        };
      }
      pollingRef.current = true;
      const base = getBase();
      console.debug("[slideshow] pollStatus request", { jobId, base });
      try {
        const response = await fetch(`${base}/api/chess/slideshow/status/${jobId}?t=${Date.now()}`, {
          cache: "no-store",
        });

        if (!response.ok) {
          console.debug("[slideshow] pollStatus failed", { jobId, status: response.status });
          if (response.status === 404) {
            const notFoundJob: SlideshowJob = {
              jobId,
              status: "error",
              progress: { step: "error", percent: 0 },
              error: "Job not found (server restart or stale job id)",
            };
            updateCurrentJob(notFoundJob);
            return notFoundJob;
          }
          throw new Error("Failed to fetch status");
        }

        const api: SlideshowApiStatus = await response.json();
        console.debug("[slideshow] pollStatus success", { jobId, api });
        const nextPollCount = bumpPollCount();
        const mapped = mapStatus(api, { lastPollAt: new Date().toISOString(), base, pollCount: nextPollCount, lastError: "" });

        if (mapped.status === "completed") {
          try {
            const result = await getResult(mapped.jobId);
            const enriched = { ...mapped, result };
            updateCurrentJob(enriched);
            return enriched;
          } catch {
            updateCurrentJob(mapped);
            return mapped;
          }
        }
        await new Promise((r) => setTimeout(r, 3000));
        updateCurrentJob(mapped);
        return mapped;
      } catch (error) {
        console.debug("[slideshow] pollStatus network error", { jobId, error });
        // Keep current state and continue with next polling tick.
        const nextJob = currentJobRef.current ?? {
          jobId,
          status: "pending",
          progress: { step: "queued", percent: 0 },
        };
        const updated = {
          ...nextJob,
          debug: {
            ...(nextJob.debug ?? {}),
            lastError: String(error),
            lastPollAt: new Date().toISOString(),
            base,
            pollCount: bumpPollCount(),
          },
        };
        updateCurrentJob(updated);
        return updated;
      } finally {
        pollingRef.current = false;
      }
    },
    [bumpPollCount, getResult, updateCurrentJob],
  );

    const startAutoPoll = useCallback(
      (jobId: string) => {
        if (autoPollingRef.current) return;
        autoPollingRef.current = true;

        (async () => {
          while (autoPollingRef.current) {
            try {
              const job = await pollStatus(jobId);
              if (job.status === "completed" || job.status === "error") {
                autoPollingRef.current = false;
                break;
              }
            } catch (e) {
              console.debug("[slideshow] autoPoll error", e);
            }
            await new Promise((r) => setTimeout(r, 3000));
          }
        })();
      },
      [pollStatus],
    );

    const stopAutoPoll = useCallback(() => {
      autoPollingRef.current = false;
    }, []);

  const reset = useCallback(() => {
    updateCurrentJob(null);
    setFormData({
      videoTitle: "",
      folderUrl: "",
      themes: [],
      confidenceThreshold: 0.3,
      durationPerImage: 3,
    });
  }, [updateCurrentJob]);

  return { currentJob, formData, setFormData, startJob, pollStatus, getResult, reset, startAutoPoll, stopAutoPoll };
}

export async function cancelJobApi(jobId: string) {
  const base = (() => {
    let b = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";
    if (typeof window !== "undefined") {
      const isLocal =
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "::1";
      if (isLocal) {
        return "http://localhost:8000";
      }
      if (!b && process.env.NODE_ENV === "development") {
        b = "http://localhost:8000";
      }
    }
    return b;
  })();

  const resp = await fetch(`${base}/api/chess/slideshow/cancel/${jobId}`, {
    method: "POST",
  });
  if (!resp.ok) throw new Error("Cancel failed");
  return resp.json();
}
