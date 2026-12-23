'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { OpeningResponse } from '@/components/chess/explorerApi';

const row = 'grid grid-cols-[12%_minmax(0,23%)_65%] items-center gap-y-2';

function percent(part: number, total: number): number {
  return total > 0 ? (part / total) * 100 : 0;
}

export default function OpeningMoves({ data, onPlay }: {
  data: OpeningResponse | null;
  onPlay: (uci: string) => boolean;
}) {
  const t = useTranslations('ChessSidebar.explorer');
  const locale = useLocale();
  const total = (data?.white || 0) + (data?.draws || 0) + (data?.black || 0);
  const count = (value: number) =>
    value >= 1_000_000
      ? new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value)
      : value.toLocaleString(locale);

  return (
    <>
      <div className={`${row} px-2 text-[11px] uppercase tracking-wide text-slate-600 dark:text-slate-300`}>
        <span>{t('tableHeaders.move')}</span>
        <span>{t('tableHeaders.games')}</span>
        <span>{t('tableHeaders.wdw')}</span>
      </div>
      {(data?.moves || []).slice(0, 10).map((move) => {
        const sum = (move.white || 0) + (move.draws || 0) + (move.black || 0);
        const shares = [
          { key: 'white', value: percent(move.white || 0, sum), className: 'bg-slate-200 text-slate-900' },
          { key: 'draw', value: percent(move.draws || 0, sum), className: 'bg-slate-500 text-white' },
          { key: 'black', value: percent(move.black || 0, sum), className: 'bg-slate-900 text-white' },
        ] as const;
        const summary = shares.map((s) => `${t(`result.${s.key}`)} ${s.value.toFixed(1)}%`).join(' • ');
        return (
          <button
            key={`${move.uci}-${move.san}`}
            type="button"
            onClick={() => onPlay(move.uci)}
            className={`${row} min-h-11 w-full rounded border border-blue-200/70 px-2 py-1 text-left text-xs transition-colors hover:border-blue-400 hover:bg-blue-100 dark:border-blue-900/60 dark:hover:border-blue-500 dark:hover:bg-blue-800/40`}
          >
            <span className="font-mono text-blue-700 dark:text-blue-300">{move.san || move.uci}</span>
            <span className="pr-2 text-[11px] leading-tight text-slate-600 dark:text-slate-300">
              {count(sum)} ({percent(sum, total).toFixed(1)}%)
            </span>
            <span className="flex h-4 w-full overflow-hidden rounded-md bg-slate-300 dark:bg-slate-700" title={summary}>
              <span className="sr-only">{summary}</span>
              {shares.map((share) => (
                <span
                  key={share.key}
                  aria-hidden
                  className={`flex h-full items-center justify-center text-[10px] font-semibold leading-none ${share.className}`}
                  style={{ width: `${share.value}%` }}
                >
                  {share.value >= 8 && `${Math.round(share.value)}%`}
                </span>
              ))}
            </span>
          </button>
        );
      })}
    </>
  );
}
