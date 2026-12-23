'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { primaryButton, softButton } from '@/components/chess/styles';

export default function BoardMenu({ editMode, onToggleEditMode, onRotateBoard, onReset, onClose }: {
  editMode: boolean;
  onToggleEditMode: () => void;
  onRotateBoard: () => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('ChessSidebar');

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-end overflow-y-auto bg-slate-950/45 p-3 sm:p-4">
      <div className="rounded-xl border border-blue-200/80 bg-white p-3 shadow-xl dark:border-blue-800 dark:bg-slate-900">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">{t('actions.menu')}</p>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={t('actions.closeMenu')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-2">
          <button type="button" onClick={onToggleEditMode} aria-pressed={editMode} className={editMode ? primaryButton : softButton}>
            {t('actions.setupPosition')}
          </button>
          <button type="button" onClick={onRotateBoard} className={softButton}>
            {t('actions.rotateBoard')}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="min-h-11 rounded-lg bg-red-100 px-3 text-sm text-red-800 transition-colors hover:bg-red-200 dark:bg-red-950/40 dark:text-red-200 dark:hover:bg-red-900/50"
          >
            {t('actions.resetBoard')}
          </button>
        </div>
      </div>
    </div>
  );
}
