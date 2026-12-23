'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import ChessBoard from '@/components/chess/ChessBoard';
import AdminTreeGraph from '@/components/chess/puzzles/AdminTreeGraph';
import PuzzleDashboard from '@/components/chess/puzzles/PuzzleDashboard';
import { fetchAdminPuzzles, removePuzzle, reorderAdminPuzzles, savePuzzle } from '@/components/chess/puzzles/api';
import {
  appendNode,
  cloneTree,
  firstLineFromTree,
  nodeAt,
  nodesAlongPath,
  normalizePuzzleTree,
  removeNode,
  replayFen,
} from '@/components/chess/puzzles/tree';
import { PuzzleItem, PuzzleMoveNode } from '@/components/chess/puzzles/types';
import { button, primaryButton } from '@/components/chess/styles';

const EMPTY_BOARD_FEN = '4k3/8/8/8/8/8/8/4K3 w - - 0 1';

type Status = { text: string; error?: boolean };

export default function AdminPuzzleStudio({ onChanged }: { onChanged: () => Promise<void> }) {
  const t = useTranslations('ChessPuzzles.admin');
  const [items, setItems] = useState<PuzzleItem[]>([]);
  const [status, setStatus] = useState<Status>({ text: '' });
  const [id, setId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [builderFen, setBuilderFen] = useState(EMPTY_BOARD_FEN);
  const [tree, setTree] = useState<PuzzleMoveNode[]>([]);
  const [selectedPath, setSelectedPath] = useState<number[]>([]);
  const [boardKey, setBoardKey] = useState(0);
  const [mode, setMode] = useState<'setup' | 'tree'>('setup');

  const loadItems = useCallback(() => fetchAdminPuzzles().then(setItems), []);

  useEffect(() => {
    loadItems().catch(() => setStatus({ text: t('failedToLoad'), error: true }));
  }, [loadItems, t]);

  const treeFen = useMemo(
    () => replayFen(builderFen, nodesAlongPath(tree, selectedPath).map((node) => node.moveUci)),
    [builderFen, selectedPath, tree],
  );

  const resetBoard = () => setBoardKey((key) => key + 1);

  const updateMove = (path: number[], value: string) => {
    const next = cloneTree(tree);
    const node = nodeAt(next, path);
    if (!node) return;
    node.moveUci = value.toLowerCase().trim();
    setTree(next);
  };

  const addMove = (parent: number[], moveUci: string) => {
    const added = appendNode(tree, parent, { moveUci, children: [] });
    if (!added) return;
    setTree(added.tree);
    setSelectedPath(added.path);
  };

  const loadForEdit = (item: PuzzleItem) => {
    setId(item.id);
    setTitle(item.title || '');
    setDescription(item.description || '');
    setEnabled(item.enabled);
    setBuilderFen(item.initialFen || EMPTY_BOARD_FEN);
    setTree(normalizePuzzleTree(item));
    setSelectedPath([]);
    setMode('setup');
    resetBoard();
    setStatus({ text: t('loaded') });
  };

  const save = async () => {
    const existing = id ? items.find((item) => item.id === id) : undefined;
    const lastOrder = items.length ? Math.max(...items.map((item) => item.roadmapOrder || 0)) : 0;
    const item = await savePuzzle({
      id,
      title,
      description,
      initialFen: builderFen,
      solutionUci: firstLineFromTree(tree),
      solutionTree: tree,
      roadmapOrder: existing?.roadmapOrder || lastOrder + 1,
      enabled,
    });
    setId(item.id);
    setStatus({ text: t('saved') });
    await loadItems();
    await onChanged();
  };

  const reorder = async (next: PuzzleItem[]) => {
    setItems(next);
    try {
      setItems(await reorderAdminPuzzles(next.map((item) => item.id)));
      setStatus({ text: t('orderSaved') });
      await onChanged();
    } catch {
      setStatus({ text: t('orderSaveFailed'), error: true });
      await loadItems().catch(() => undefined);
    }
  };

  const remove = async (puzzleId: string) => {
    await removePuzzle(puzzleId);
    if (id === puzzleId) setId(undefined);
    setStatus({ text: '' });
    await loadItems();
    await onChanged();
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-300 bg-white/70 p-4 dark:border-slate-700 dark:bg-slate-900/70">
      <h2 className="text-xl font-semibold">{t('title')}</h2>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <input
            className="min-h-11 w-full rounded-lg border border-slate-300 bg-transparent px-3 dark:border-slate-700"
            placeholder={t('titlePlaceholder')}
            aria-label={t('titlePlaceholder')}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
            placeholder={t('descriptionPlaceholder')}
            aria-label={t('descriptionPlaceholder')}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" className="h-5 w-5" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
            {t('enabled')}
          </label>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {(['setup', 'tree'] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={mode === value ? primaryButton : button}
                aria-pressed={mode === value}
                onClick={() => {
                  setMode(value);
                  resetBoard();
                }}
              >
                {t(value === 'setup' ? 'setupMode' : 'recordMode')}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" className={button} onClick={() => setTree((prev) => [...prev, { moveUci: '', children: [] }])}>
              {t('addCriticalMove')}
            </button>
            {!!selectedPath.length && (
              <button type="button" className={button} onClick={() => addMove(selectedPath, '')}>
                {t('addDeeper')}
              </button>
            )}
          </div>

          <button type="button" className={primaryButton} onClick={() => save().catch(() => setStatus({ text: t('saveFailed'), error: true }))}>
            {t('save')}
          </button>
          <p role="status" className={`text-sm ${status.error ? 'text-red-700 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
            {status.text}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="max-h-[520px] overflow-auto rounded-xl border border-slate-300 p-3 dark:border-slate-700">
          <p className="mb-2 text-sm font-semibold">{t('criticalMoveTree')}</p>
          <p className="mb-2 text-xs text-slate-600 dark:text-slate-300">{t('criticalMoveTreeHint')}</p>
          <AdminTreeGraph
            nodes={tree}
            selectedPath={selectedPath}
            onSelectPath={setSelectedPath}
            onUpdateMove={updateMove}
            onAddChild={(path) => addMove(path, '')}
            onRemove={(path) => {
              setTree(removeNode(tree, path));
              setSelectedPath([]);
            }}
          />
        </div>
        <div className="overflow-hidden rounded-xl border border-slate-300 dark:border-slate-700">
          <ChessBoard
            key={`${mode}-${treeFen}-${builderFen}-${boardKey}`}
            initialFen={mode === 'setup' ? builderFen : treeFen}
            showPanels={false}
            initialEditMode={mode === 'setup'}
            onPositionChange={(fen) => {
              if (mode === 'setup') setBuilderFen(fen);
            }}
            onMove={(move) => {
              if (mode === 'tree') addMove(selectedPath, move.uci);
            }}
          />
        </div>
      </div>

      <PuzzleDashboard
        items={items}
        onEdit={loadForEdit}
        onDelete={(puzzleId) => remove(puzzleId).catch(() => setStatus({ text: t('deleteFailed'), error: true }))}
        onReorder={reorder}
      />
    </section>
  );
}
