'use client';

import { useState } from 'react';
import { Settings } from 'lucide-react';
import { useTranslations } from 'next-intl';
import EngineSettings from '@/components/chess/EngineSettings';
import type { useStockfishAnalysis } from '@/hooks/chess/useStockfishAnalysis';

const SOURCE_CLASSES = {
  cloud: 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200',
  local: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  idle: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
};

interface EngineHeaderProps {
  analysis: ReturnType<typeof useStockfishAnalysis>;
  enabled: boolean;
  depth: number;
  multiPv: number;
  onToggle: () => void;
  onDepthChange: (value: number) => void;
  onMultiPvChange: (value: number) => void;
}

export default function EngineHeader({
  analysis,
  enabled,
  depth,
  multiPv,
  onToggle,
  onDepthChange,
  onMultiPvChange,
}: EngineHeaderProps) {
  const t = useTranslations('ChessSidebar');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { analysisSource, engineDepth, engineNpsMn, evaluation, isAnalyzing, progressPercent } = analysis;

  return (
    <div className="relative z-30">
      <div className="border-b border-blue-200/80 bg-gradient-to-br from-blue-50 via-slate-50 to-blue-100 dark:border-blue-900/80 dark:from-blue-950/50 dark:via-slate-900 dark:to-blue-900/40">
        {enabled && (
          <div className="absolute inset-x-0 top-0 h-1 overflow-hidden bg-blue-200/60 dark:bg-blue-900/50">
            <div
              className="relative h-full bg-blue-500 transition-[width] duration-300 ease-out motion-reduce:transition-none"
              style={{ width: `${progressPercent}%` }}
            >
              {isAnalyzing && <div className="progress-spark absolute inset-y-0 w-10 motion-reduce:hidden" />}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 p-4">
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={onToggle}
            className={`relative h-5 w-11 shrink-0 rounded-full transition-colors before:absolute before:-inset-3 before:content-[''] ${
              enabled ? 'bg-blue-600' : 'bg-slate-400'
            }`}
            aria-label={t('actions.toggleEngine')}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${enabled ? 'left-6' : 'left-0.5'}`}
            />
          </button>

          <p className="font-mono text-lg leading-tight text-blue-700 dark:text-blue-300">{evaluation}</p>
          <div className="min-w-0 leading-tight">
            <p className="text-xs text-blue-800 dark:text-blue-300">
              {t(analysisSource === 'cloud' ? 'engine.cloud' : 'engine.local')}
            </p>
            {enabled && (
              <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-600 dark:text-slate-300">
                <span>{t('controls.depth')} {engineDepth || '-'}</span>
                <span>{engineNpsMn}</span>
                <span className={`rounded px-1.5 py-0.5 font-semibold ${SOURCE_CLASSES[analysisSource]}`}>
                  {t(`source.${analysisSource}`)}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen((open) => !open)}
            className={`ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-blue-700 transition-colors dark:text-blue-300 ${
              settingsOpen ? 'bg-blue-200/90 dark:bg-blue-800/60' : 'hover:bg-blue-100/70 dark:hover:bg-blue-900/40'
            }`}
            aria-label={t('actions.engineSettings')}
            aria-expanded={settingsOpen}
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {settingsOpen && (
        <EngineSettings
          depth={depth}
          multiPv={multiPv}
          onDepthChange={onDepthChange}
          onMultiPvChange={onMultiPvChange}
        />
      )}

      <style jsx global>{`
        .progress-spark {
          background: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.9) 50%, rgba(255, 255, 255, 0) 100%);
          animation: progress-spark-move 1s linear infinite;
          filter: blur(0.2px);
        }

        @keyframes progress-spark-move {
          from {
            transform: translateX(-180%);
          }
          to {
            transform: translateX(320%);
          }
        }
      `}</style>
    </div>
  );
}
