'use client';

import { useTranslations } from 'next-intl';

export default function MoveList({ moves, positionIndex, onGoToMove }: {
  moves: string[];
  positionIndex: number;
  onGoToMove: (index: number) => void;
}) {
  const t = useTranslations('ChessSidebar');

  const moveButton = (ply: number) => (
    <button
      type="button"
      onClick={() => onGoToMove(ply)}
      disabled={!moves[ply - 1]}
      aria-current={positionIndex === ply ? 'step' : undefined}
      className={`min-h-11 flex-1 rounded px-1 text-left sm:min-h-7 ${
        positionIndex === ply
          ? 'bg-blue-200 font-bold dark:bg-blue-900'
          : 'enabled:hover:bg-slate-300 dark:enabled:hover:bg-slate-600'
      }`}
    >
      {moves[ply - 1]}
    </button>
  );

  return (
    <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-4 font-mono text-sm">
      {Array.from({ length: Math.ceil(moves.length / 2) }, (_, i) => (
        <div key={i} className="flex items-center gap-2 rounded p-1">
          <span className="w-8 text-slate-600 dark:text-slate-300">{i + 1}.</span>
          {moveButton(i * 2 + 1)}
          {moveButton(i * 2 + 2)}
        </div>
      ))}
      {moves.length === 0 && (
        <span className="block p-2 text-center italic text-slate-600 dark:text-slate-300">{t('noMovesYet')}</span>
      )}
    </div>
  );
}
