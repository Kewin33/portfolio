'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { samePath, uciToSanAndFen } from '@/components/chess/puzzles/tree';
import type { FlowNode } from '@/components/chess/puzzles/usePuzzleAttempt';

interface UserTreeGraphProps {
  nodes: FlowNode[];
  rootFen: string;
  selectedPath: number[];
  openPaths: number[][];
  /** Both missing while the solution is shown: the tree is then read only. */
  onSelect?: (path: number[]) => void;
  onDelete?: (path: number[]) => void;
}

export default function UserTreeGraph(props: UserTreeGraphProps) {
  if (!props.nodes.length) return <div className="h-6" />;
  return (
    <div className="overflow-auto py-2">
      <div className="min-w-max px-2">
        <Row {...props} path={[]} />
      </div>
    </div>
  );
}

function Row({ path, ...props }: UserTreeGraphProps & { path: number[] }) {
  const t = useTranslations('ChessPuzzles.player');
  const { nodes, rootFen, selectedPath, openPaths, onSelect, onDelete } = props;

  return (
    <div className="flex items-start justify-center gap-6">
      {nodes.map((node, index) => {
        const current = [...path, index];
        const selected = samePath(current, selectedPath);
        const open = openPaths.some((p) => samePath(p, current));
        const move = uciToSanAndFen(rootFen, node.moveUci);
        const own = node.source === 'user';

        return (
          <div key={current.join('.')} className="flex flex-col items-center">
            <div
              className={`flex w-48 items-stretch rounded-xl border ${
                own
                  ? 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900'
                  : 'border-blue-500/70 bg-blue-50 dark:bg-blue-950/40'
              } ${selected ? 'ring-2 ring-blue-500' : open ? 'ring-2 ring-blue-300' : ''}`}
            >
              <button
                type="button"
                className="min-h-11 flex-1 rounded-xl p-2 text-left"
                onClick={() => onSelect?.(current)}
                disabled={!onSelect}
                aria-current={selected ? 'step' : undefined}
              >
                <span className="block font-mono text-sm">{move.san || node.moveUci}</span>
                <span className="mt-1 block text-[11px] uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  {t(own ? 'source.user' : 'source.critical')}
                </span>
              </button>
              {own && onDelete && (
                <button
                  type="button"
                  className="flex w-11 shrink-0 items-center justify-center rounded-xl text-red-600 hover:bg-slate-100 dark:text-red-400 dark:hover:bg-slate-800"
                  onClick={() => onDelete(current)}
                  aria-label={t('actions.deleteNode')}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {node.children.length > 0 && (
              <>
                <div className="h-4 w-px bg-slate-300 dark:bg-slate-700" />
                <Row {...props} nodes={node.children} rootFen={move.fen} path={current} />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
