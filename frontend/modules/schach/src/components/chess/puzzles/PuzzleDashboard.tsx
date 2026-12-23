'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PuzzleItem } from '@/components/chess/puzzles/types';
import { button } from '@/components/chess/styles';

export default function PuzzleDashboard({ items, onEdit, onDelete, onReorder }: {
  items: PuzzleItem[];
  onEdit: (item: PuzzleItem) => void;
  onDelete: (puzzleId: string) => void;
  onReorder: (items: PuzzleItem[]) => void;
}) {
  const t = useTranslations('ChessPuzzles.admin');
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const drop = (targetId: string) => {
    const from = items.findIndex((item) => item.id === draggingId);
    const to = items.findIndex((item) => item.id === targetId);
    setDraggingId(null);
    if (from < 0 || to < 0 || from === to) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onReorder(next);
  };

  return (
    <div className="border-t border-slate-200 pt-2 dark:border-slate-700">
      <h3 className="mb-2 font-semibold">{t('dashboard')}</h3>
      <div className="max-h-64 space-y-2 overflow-auto pr-2">
        {items.map((item) => (
          <div
            key={item.id}
            draggable
            onDragStart={() => setDraggingId(item.id)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => drop(item.id)}
            className={`flex cursor-move items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700 ${draggingId === item.id ? 'opacity-60' : ''}`}
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{item.title}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300">#{item.roadmapOrder}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" className={button} onClick={() => onEdit(item)}>
                {t('edit')}
              </button>
              <button type="button" className={`${button} !text-red-700 dark:!text-red-400`} onClick={() => onDelete(item.id)}>
                {t('delete')}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
