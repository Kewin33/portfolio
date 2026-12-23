'use client';

import { useTranslations } from 'next-intl';
import { samePath } from '@/components/chess/puzzles/tree';
import { PuzzleMoveNode } from '@/components/chess/puzzles/types';

const small = 'min-h-11 min-w-11 rounded-lg border border-slate-300 px-2 text-xs dark:border-slate-700';

interface AdminTreeGraphProps {
  nodes: PuzzleMoveNode[];
  selectedPath: number[];
  onSelectPath: (path: number[]) => void;
  onUpdateMove: (path: number[], value: string) => void;
  onAddChild: (path: number[]) => void;
  onRemove: (path: number[]) => void;
}

export default function AdminTreeGraph({
  nodes,
  selectedPath,
  onSelectPath,
  onUpdateMove,
  onAddChild,
  onRemove,
}: AdminTreeGraphProps) {
  const t = useTranslations('ChessPuzzles.admin');

  if (!nodes.length) {
    return <div className="text-sm text-slate-600 dark:text-slate-300">{t('noCriticalMovesYet')}</div>;
  }

  return (
    <div className="overflow-auto py-2">
      <div className="min-w-max px-2">
        <TreeRow
          nodes={nodes}
          path={[]}
          selectedPath={selectedPath}
          onSelectPath={onSelectPath}
          onUpdateMove={onUpdateMove}
          onAddChild={onAddChild}
          onRemove={onRemove}
        />
      </div>
    </div>
  );
}

interface TreeRowProps extends AdminTreeGraphProps {
  path: number[];
}

function TreeRow({
  nodes,
  path,
  selectedPath,
  onSelectPath,
  onUpdateMove,
  onAddChild,
  onRemove,
}: TreeRowProps) {
  const t = useTranslations('ChessPuzzles.admin');

  return (
    <div className="flex items-start justify-center gap-6">
      {nodes.map((node, idx) => {
        const currentPath = [...path, idx];
        const selected = samePath(currentPath, selectedPath);
        const hasChildren = (node.children || []).length > 0;

        return (
          <div key={currentPath.join('.')} className="flex flex-col items-center">
            <div className={`rounded-xl border p-2 w-52 bg-white/80 dark:bg-slate-900/80 ${selected ? 'border-blue-500' : 'border-slate-300 dark:border-slate-700'}`}>
              <div className="flex gap-1 mb-2">
                <button type="button" className={small} onClick={() => onSelectPath(currentPath)} aria-pressed={selected}>
                  {t('select')}
                </button>
                <button type="button" className={small} onClick={() => onAddChild(currentPath)} aria-label={t('addChild')}>
                  +
                </button>
                <button type="button" className={`${small} text-red-700 dark:text-red-400`} onClick={() => onRemove(currentPath)} aria-label={t('removeMove')}>
                  x
                </button>
              </div>
              <input
                value={node.moveUci}
                onChange={(e) => onUpdateMove(currentPath, e.target.value)}
                placeholder={t('uciMovePlaceholder')}
                aria-label={t('uciMovePlaceholder')}
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-transparent px-2 text-sm dark:border-slate-700"
              />
            </div>

            {hasChildren && <div className="w-px h-4 bg-slate-300 dark:bg-slate-700" />}

            {hasChildren && (
              <TreeRow
                nodes={node.children || []}
                path={currentPath}
                selectedPath={selectedPath}
                onSelectPath={onSelectPath}
                onUpdateMove={onUpdateMove}
                onAddChild={onAddChild}
                onRemove={onRemove}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
