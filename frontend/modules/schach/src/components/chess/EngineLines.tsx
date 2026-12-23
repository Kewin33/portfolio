'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { EngineLine } from '@/utils/chess/stockfishAnalysisUtils';

const lineBox = 'rounded-md border border-blue-200/70 bg-white/70 px-2 py-1 dark:border-blue-900/60 dark:bg-blue-950/20';

export default function EngineLines({ lines, isAnalyzing, multiPv }: {
  lines: EngineLine[];
  isAnalyzing: boolean;
  multiPv: number;
}) {
  const t = useTranslations('ChessSidebar.actions');
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-1.5 border-b border-blue-200/80 bg-white px-4 py-2 text-xs dark:border-blue-900/70 dark:bg-slate-900">
      {lines.length === 0 && isAnalyzing
        ? Array.from({ length: Math.max(1, multiPv) }, (_, i) => (
            <div key={i} className={lineBox}>
              <div className="h-4 w-full animate-pulse rounded bg-blue-100 motion-reduce:animate-none dark:bg-blue-900/40" />
            </div>
          ))
        : lines.map((line) => {
            const open = !!expanded[line.multipv];
            const preview = line.isLong && !open ? `${line.pvSan.slice(0, 56)}...` : line.pvSan;
            return (
              <div key={line.multipv} className={lineBox}>
                <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
                  <p className="whitespace-nowrap font-mono text-blue-700 dark:text-blue-300">{line.scoreText}</p>
                  <p className="truncate text-slate-700 dark:text-slate-200">{preview || '-'}</p>
                  {line.isLong && (
                    <button
                      type="button"
                      onClick={() => setExpanded((prev) => ({ ...prev, [line.multipv]: !open }))}
                      className="h-11 w-11 rounded text-blue-700 hover:bg-blue-100 sm:h-6 sm:w-6 dark:text-blue-300 dark:hover:bg-blue-900/40"
                      aria-label={open ? t('collapseLine') : t('expandLine')}
                      aria-expanded={open}
                    >
                      {open ? '▴' : '▾'}
                    </button>
                  )}
                </div>
                {line.isLong && open && <p className="mt-1 break-words text-slate-700 dark:text-slate-200">{line.pvSan}</p>}
              </div>
            );
          })}
    </div>
  );
}
