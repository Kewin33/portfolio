"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

interface SlideshowLandingProps {
  onStart: (payload: {
    videoTitle: string;
    folderUrl: string;
    themes: string[];
    confidenceThreshold: number;
    durationPerImage: number;
  }) => Promise<unknown>;
}

export default function SlideshowLanding({ onStart }: SlideshowLandingProps) {
  const t = useTranslations("chess.slideshow");

  const [videoTitle, setVideoTitle] = useState("");
  const [folderUrl, setFolderUrl] = useState("");
  const [themes, setThemes] = useState<string[]>([]);
  const [currentTheme, setCurrentTheme] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.3);
  const [durationPerImage, setDurationPerImage] = useState(3.0);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const addTheme = () => {
    if (currentTheme.trim() && !themes.includes(currentTheme.trim())) {
      setThemes([...themes, currentTheme.trim()]);
      setCurrentTheme("");
    }
  };

  const removeTheme = (theme: string) => {
    setThemes(themes.filter((t) => t !== theme));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!videoTitle.trim()) {
      setError(t("validation.titleRequired"));
      setLoading(false);
      return;
    }

    if (!folderUrl.trim()) {
      setError(t("validation.folderUrlRequired"));
      setLoading(false);
      return;
    }

    if (themes.length === 0) {
      setError(t("validation.themesRequired"));
      setLoading(false);
      return;
    }

    try {
      await onStart({
        videoTitle,
        folderUrl,
        themes,
        confidenceThreshold,
        durationPerImage,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errors.submitFailed"));
    } finally {
      setLoading(false);
    }
  };

  // Landing form
  return (
    <div className="rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 p-3 sm:p-6 dark:from-slate-900 dark:to-slate-800">
      <div className="mx-auto w-full min-w-0 max-w-2xl">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-lg sm:p-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            {t("title")}
          </h2>
          <p className="text-slate-600 dark:text-slate-300 mb-8">
            {t("description")}
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Video Title */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                {t("fields.videoTitle")}
              </label>
              <input
                type="text"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                maxLength={100}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                placeholder={t("fields.videoTitlePlaceholder")}
                disabled={loading}
              />
            </div>

            {/* Google Drive Folder URL */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                {t("fields.folderUrl")}
              </label>
              <input
                type="url"
                value={folderUrl}
                onChange={(e) => setFolderUrl(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                placeholder="https://drive.google.com/drive/folders/..."
                disabled={loading}
              />
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {t("fields.folderUrlHint")}
              </p>
            </div>

            {/* Themes */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                {t("fields.themes")}
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                <input
                  type="text"
                  value={currentTheme}
                  onChange={(e) => setCurrentTheme(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTheme();
                    }
                  }}
                  className="min-w-0 flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-700 dark:text-white"
                  placeholder={t("fields.themesPlaceholder")}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={addTheme}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition disabled:opacity-50"
                  disabled={loading || !currentTheme.trim()}
                >
                  {t("buttons.add")}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {themes.map((theme) => (
                  <div
                    key={theme}
                    className="flex items-center gap-2 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100 px-3 py-1 rounded-full text-sm"
                  >
                    {theme}
                    <button
                      type="button"
                      onClick={() => removeTheme(theme)}
                      className="text-blue-600 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-100"
                      disabled={loading}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Advanced Options */}
            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-2"
              >
                <span>{showAdvanced ? "▼" : "▶"}</span>
                {t("buttons.advancedOptions")}
              </button>

              {showAdvanced && (
                <div className="mt-4 space-y-4">
                  {/* Confidence Threshold */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      {t("fields.confidenceThreshold")} ({(confidenceThreshold * 100).toFixed(0)}%)
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={confidenceThreshold}
                      onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                      className="w-full"
                      disabled={loading}
                    />
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                      {t("fields.confidenceThresholdHint")}
                    </p>
                  </div>

                  {/* Duration per Image */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      {t("fields.durationPerImage")} ({durationPerImage.toFixed(1)}s)
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="0.5"
                      value={durationPerImage}
                      onChange={(e) => setDurationPerImage(parseFloat(e.target.value))}
                      className="w-full"
                      disabled={loading}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg text-red-700 dark:text-red-100 text-sm">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || themes.length === 0}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? t("buttons.generating") : t("buttons.generate")}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
