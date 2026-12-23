"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { SlideshowJob } from "@/hooks/chess/useSlideshowState";
import { cancelJobApi } from "@/hooks/chess/useSlideshowState";
import SlideshowDebugPanel from "./SlideshowDebugPanel";

interface SlideshowLoadingProps {
  job: SlideshowJob;
  onCancel?: (jobId: string) => Promise<void> | void;
}

const stepDescriptions: Record<string, string> = {
  fetching_images: "Bilder werden heruntergeladen",
  clustering: "Clustering wird durchgeführt",
  cluster_classification: "Cluster-Theme werden zugewiesen",
  picture_classification: "Bild-Theme werden klassifiziert",
  final_classification: "Finale Klassifizierung",
  generating_video: "Video wird generiert",
  done: "Fertig",
  error: "Fehler",
};

export default function SlideshowLoading({ job, onCancel }: SlideshowLoadingProps) {
  const t = useTranslations("chess.slideshow.loading");
  const [displayStep, setDisplayStep] = useState(stepDescriptions[job.progress.step] || job.progress.step);

  useEffect(() => {
    const newDescription = stepDescriptions[job.progress.step] || job.progress.step;
    setDisplayStep(newDescription);
  }, [job.progress.step]);

  const steps = [
    { key: "fetching_images", label: t("steps.fetchingImages") },
    { key: "clustering", label: t("steps.clustering") },
    { key: "cluster_classification", label: t("steps.clusterClassification") },
    { key: "picture_classification", label: t("steps.pictureClassification") },
    { key: "final_classification", label: t("steps.finalClassification") },
    { key: "generating_video", label: t("steps.generatingVideo") },
  ];

  const currentStepIndex = steps.findIndex((s) => s.key === job.progress.step);

  const stepRanges: Record<string, [number, number]> = {
    fetching_images: [0, 30],
    clustering: [30, 45],
    cluster_classification: [45, 60],
    picture_classification: [60, 75],
    final_classification: [75, 88],
    generating_video: [88, 100],
  };

  const getStepProgress = (stepKey: string, index: number): number => {
    if (currentStepIndex < 0) {
      return stepKey === "fetching_images" ? job.progress.percent : 0;
    }
    if (index < currentStepIndex) {
      return 100;
    }
    if (index > currentStepIndex) {
      return 0;
    }
    const range = stepRanges[stepKey];
    if (!range) {
      return 0;
    }
    const [start, end] = range;
    const span = Math.max(1, end - start);
    const local = ((job.progress.percent - start) / span) * 100;
    return Math.max(0, Math.min(100, local));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-6">
      <div className="mx-auto w-full min-w-0 max-w-2xl">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-lg sm:p-8">
          {/* Header */}
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-8 text-center">
            {t("title")}
          </h2>

          {/* Progress Visualization */}
          <div className="mb-8">
            <div className="relative">
              {/* Steps Timeline */}
              <div className="space-y-4">
                {steps.map((step, index) => {
                  const isCompleted = index < currentStepIndex;
                  const isActive = index === currentStepIndex;

                  return (
                    <div key={step.key} className="flex items-center gap-4">
                      {/* Step Circle */}
                      <div
                        className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                          isCompleted
                            ? "bg-green-500 text-white"
                            : isActive
                              ? "bg-blue-500 text-white scale-110"
                              : "bg-slate-300 dark:bg-slate-600 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {isCompleted ? "✓" : index + 1}
                      </div>

                      {/* Step Label */}
                      <div className="flex-1">
                        <p
                          className={`font-medium transition-colors ${
                            isActive
                              ? "text-blue-600 dark:text-blue-400"
                              : isCompleted
                                ? "text-green-600 dark:text-green-400"
                                : "text-slate-600 dark:text-slate-400"
                          }`}
                        >
                          {step.label}
                        </p>
                        <div className="mt-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              isCompleted
                                ? "bg-green-500"
                                : isActive
                                  ? "bg-blue-500"
                                  : "bg-slate-400 dark:bg-slate-500"
                            }`}
                            style={{ width: `${getStepProgress(step.key, index)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Main Progress Bar */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {t("overallProgress")}
              </span>
              <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                {job.progress.percent}%
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-blue-600 h-full transition-all duration-300"
                style={{ width: `${job.progress.percent}%` }}
              />
            </div>
          </div>

          {/* Current Step Info */}
          <div className="text-center">
            <p className="text-slate-600 dark:text-slate-400 text-sm mb-2">
              {t("currentStep")}
            </p>
            <p className="text-lg font-semibold text-slate-900 dark:text-white">
              {displayStep}
            </p>
          </div>

            {/* Download counts for fetching_images */}
            {job.progress.step === "fetching_images" && job.progress.current != null && job.progress.total != null && (
              <div className="text-center mt-4">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {t("downloadedCount", { current: job.progress.current, total: job.progress.total })}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{job.progress.file}</p>
              </div>
            )}

          {/* Animated Dots */}
          <div className="flex justify-center gap-2 mt-8">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-3 h-3 rounded-full bg-blue-500"
                style={{
                  animation: `pulse 1.5s ease-in-out ${i * 0.3}s infinite`,
                }}
              />
            ))}
          </div>

          {/* Cancel button */}
          <div className="mt-6 flex justify-center">
            <button
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              onClick={async () => {
                try {
                  if (typeof onCancel === "function") {
                    await onCancel(job.jobId);
                  } else {
                    await cancelJobApi(job.jobId);
                  }
                } catch (e) {
                  console.error("Cancel failed", e);
                }
              }}
            >
              {t("cancel")}
            </button>
          </div>

          <SlideshowDebugPanel job={job} />
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%,
          100% {
            opacity: 0.5;
            transform: scale(0.8);
          }
          50% {
            opacity: 1;
            transform: scale(1.1);
          }
        }
      `}</style>
    </div>
  );
}
