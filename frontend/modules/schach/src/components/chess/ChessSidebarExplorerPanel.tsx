'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ExplorerError } from '@/components/chess/explorerApi';
import OpeningMoves from '@/components/chess/OpeningMoves';
import TablebaseMoves from '@/components/chess/TablebaseMoves';
import { useExplorer } from '@/components/chess/useExplorer';

const choice = (active: boolean) =>
  `min-h-11 rounded px-2 text-xs ${
    active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
  }`;

export default function ChessSidebarExplorerPanel({ currentFen, onPlayUciMove, onClose }: {
  currentFen: string;
  onPlayUciMove: (uci: string) => boolean;
  onClose: () => void;
}) {
  const t = useTranslations('ChessSidebar.explorer');
  const explorer = useExplorer(currentFen);
  const { mode, tab, loading, error, needsPlayer } = explorer;
  const fade = `mt-3 space-y-1.5 transition-opacity ${loading ? 'opacity-40' : 'opacity-100'}`;

  return (
    <div className="explorer-scrollbar absolute inset-x-0 bottom-[76px] z-50 h-[60%] overflow-auto border-t border-blue-200 bg-white p-3 shadow-[0_-10px_24px_rgba(0,0,0,0.24)] dark:border-blue-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">{t('title')}</p>
        {loading && <span className="ml-auto animate-pulse text-[11px] text-blue-700 dark:text-blue-300">{t('loading')}</span>}
        <button
          type="button"
          onClick={onClose}
          className="flex h-11 w-11 items-center justify-center rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
          aria-label={t('actions.close')}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {mode === 'opening' ? (
        <>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(['masters', 'lichess', 'player'] as const).map((item) => (
              <button key={item} type="button" onClick={() => explorer.setTab(item)} aria-pressed={tab === item} className={choice(tab === item)}>
                {t(`tabs.${item}`)}
              </button>
            ))}
          </div>

          {tab === 'player' && (
            <div className="mt-2 grid grid-cols-[1fr_auto_auto] items-center gap-2">
              <input
                value={explorer.playerName}
                onChange={(e) => explorer.setPlayerName(e.target.value)}
                className="min-h-11 w-full min-w-0 rounded border border-slate-300 px-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                placeholder={t('player.usernamePlaceholder')}
                aria-label={t('player.usernamePlaceholder')}
              />
              {(['white', 'black'] as const).map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => explorer.setPlayerColor(color)}
                  aria-pressed={explorer.playerColor === color}
                  className={choice(explorer.playerColor === color)}
                >
                  {t(`player.${color}`)}
                </button>
              ))}
            </div>
          )}

          <div className={fade}>
            <OpeningMoves data={explorer.opening} onPlay={onPlayUciMove} />
            {!loading && !error && !needsPlayer && !explorer.opening?.moves?.length && (
              <p className="text-xs text-slate-600 dark:text-slate-300">{t('noDataForPosition')}</p>
            )}
          </div>
        </>
      ) : (
        <div className={fade}>
          <TablebaseMoves data={explorer.tablebase} onPlay={onPlayUciMove} />
          {!loading && !error && !explorer.tablebase?.moves?.length && (
            <p className="text-xs text-slate-600 dark:text-slate-300">{t('tablebase.noMoves')}</p>
          )}
        </div>
      )}

      {(needsPlayer || error) && (
        <p role="alert" className="mt-3 text-xs text-red-700 dark:text-red-400">
          {needsPlayer
            ? t('errors.enterLichessUsername')
            : error instanceof ExplorerError
              ? t(`errors.${error.code}`, error.values)
              : t('errors.unknown')}
        </p>
      )}

      <style jsx global>{`
        .explorer-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: rgba(100, 116, 139, 0.75) transparent;
        }
      `}</style>
    </div>
  );
}
