'use client';

import { useTranslations } from 'next-intl';
import type { TablebaseResponse } from '@/components/chess/explorerApi';

export default function TablebaseMoves({ data, onPlay }: {
  data: TablebaseResponse | null;
  onPlay: (uci: string) => boolean;
}) {
  const t = useTranslations('ChessSidebar.explorer.tablebase');
  const category = (value?: string) => {
    if (!value) return '-';
    return t.has(`categories.${value}`) ? t(`categories.${value}`) : value;
  };
  const distances = (dtz?: number, dtm?: number) =>
    [dtz != null && `DTZ ${dtz}`, dtm != null && `DTM ${dtm}`].filter(Boolean).map((d) => ` • ${d}`).join('');

  return (
    <>
      <p className="text-xs text-slate-600 dark:text-slate-300">{t('suitable')}</p>
      {data?.category && (
        <p className="text-xs text-blue-700 dark:text-blue-300">
          {category(data.category)}
          {distances(data.dtz, data.dtm)}
        </p>
      )}
      {(data?.moves || []).slice(0, 10).map((move) => (
        <button
          key={`${move.uci}-${move.san}`}
          type="button"
          onClick={() => onPlay(move.uci)}
          className="block min-h-11 w-full rounded border border-blue-200/70 px-2 py-1 text-left text-xs transition-colors hover:border-blue-400 hover:bg-blue-100 dark:border-blue-900/60 dark:hover:border-blue-500 dark:hover:bg-blue-800/40"
        >
          <span className="block font-mono text-blue-700 dark:text-blue-300">{move.san || move.uci}</span>
          <span className="block text-slate-600 dark:text-slate-300">
            {category(move.category)}
            {distances(move.dtz, move.dtm)}
          </span>
        </button>
      ))}
    </>
  );
}
