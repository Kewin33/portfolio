"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, useEffect } from "react";
import type { SlideshowJob } from "@/hooks/chess/useSlideshowState";

interface SlideshowOutputProps {
  job: SlideshowJob;
  onReset: () => void;
}

export default function SlideshowOutput({ job, onReset }: SlideshowOutputProps) {
  const t = useTranslations("chess.slideshow.output");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const videoPath = job.result?.video_path || "";
  const directDriveUrl = (job.result as any)?.video_view_url || "";
  const downloadPath = (job.result as any)?.video_download_path || videoPath || directDriveUrl;
  const metadata = (job.result?.metadata ?? {}) as Record<string, any>;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleLoadedMetadata = () => setDuration(video.duration);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
    };
  }, []);

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(downloadPath, { cache: "no-store" });
      if (!response.ok) {
        // Fallback: open direct public Drive URL if proxy is temporarily unavailable.
        if (directDriveUrl) {
          window.open(directDriveUrl, "_blank", "noopener,noreferrer");
          return;
        }
        throw new Error(`Download failed with status ${response.status}`);
      }

      const blob = await response.blob();
      if (blob.size < 2048) {
        const text = await blob.text().catch(() => "");
        if (text.includes("Google Drive unavailable") || text.includes("Failed to fetch file from Drive")) {
          if (directDriveUrl) {
            window.open(directDriveUrl, "_blank", "noopener,noreferrer");
            return;
          }
        }
      }
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${metadata.title || "slideshow"}.mp4`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      alert(t("errors.downloadFailed"));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            {t("title")}
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            {t("description")}
          </p>
        </div>

        {/* Video Player */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg overflow-hidden mb-6">
          <div className="relative bg-black aspect-video flex items-center justify-center">
            {videoPath ? (
              <video
                ref={videoRef}
                src={videoPath}
                className="w-full h-full"
                preload="metadata"
                onError={() => {
                  // Proxy can fail if OAuth refresh endpoint is unreachable.
                  // Fallback to direct Drive URL for playback.
                  if (videoRef.current && directDriveUrl) {
                    videoRef.current.src = directDriveUrl;
                  }
                }}
              />
            ) : (
              <div className="text-slate-600 text-center dark:text-slate-300">
                <p className="text-lg">{t("noVideo")}</p>
              </div>
            )}
          </div>

          {/* Video Controls */}
          {videoPath && duration > 0 && (
            <div className="p-4 bg-slate-100 dark:bg-slate-700">
              {/* Play/Pause Controls */}
              <div className="flex items-center gap-4 mb-4">
                <button
                  type="button"
                  onClick={togglePlayPause}
                  className="p-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white transition"
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? "⏸" : "▶"}
                </button>

                {/* Time Display */}
                <div className="text-sm text-slate-700 dark:text-slate-300 font-mono">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max={duration}
                  value={currentTime}
                  onChange={(e) => {
                    const time = parseFloat(e.target.value);
                    if (videoRef.current) {
                      videoRef.current.currentTime = time;
                    }
                  }}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>0:00</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 shadow">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
              {t("metadata.duration")}
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {job.result?.duration ? formatTime(job.result.duration) : "-"}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 shadow">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
              {t("metadata.images")}
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {String(metadata.images_processed ?? "-")}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg p-4 shadow">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">
              {t("metadata.themes")}
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {(metadata.themes as Array<unknown>)?.length ?? 0}
            </p>
          </div>
        </div>

        {/* Themes Display */}
        {(metadata.themes as Array<unknown>) && (metadata.themes as Array<unknown>).length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 shadow mb-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">
              {t("metadata.themesUsed")}
            </h3>
            <div className="flex flex-wrap gap-2">
              {(metadata.themes as Array<string> | undefined ?? []).map((theme: string) => (
                <span
                  key={theme}
                  className="px-4 py-2 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 rounded-full text-sm font-medium"
                >
                  {theme}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={handleDownload}
            disabled={!videoPath}
            className="flex-1 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={t("buttons.download")}
          >
            {t("buttons.download")}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="flex-1 py-3 bg-slate-300 dark:bg-slate-600 hover:bg-slate-400 dark:hover:bg-slate-500 text-slate-900 dark:text-white font-semibold rounded-lg transition"
            aria-label={t("buttons.createNew")}
          >
            {t("buttons.createNew")}
          </button>
        </div>
      </div>
    </div>
  );
}
