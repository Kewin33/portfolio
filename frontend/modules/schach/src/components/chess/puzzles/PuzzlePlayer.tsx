'use client';

import { useState } from 'react';
import { Check, CircleHelp, RotateCcw, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import ChessBoard from '@/components/chess/ChessBoard';
import ChessDialog from '@/components/chess/ChessDialog';
import UserTreeGraph from '@/components/chess/puzzles/UserTreeGraph';
import { PuzzleItem } from '@/components/chess/puzzles/types';
import { usePuzzleAttempt, type FlowNode } from '@/components/chess/puzzles/usePuzzleAttempt';
import { button, confirmButton } from '@/components/chess/styles';

interface PuzzlePlayerProps {
  puzzle: PuzzleItem;
  onSolved: (puzzleId: string) => Promise<void>;
}

const asFlowNodes = (nodes: PuzzleItem['solutionTree'] = []): FlowNode[] =>
  nodes.map((node) => ({ moveUci: node.moveUci, source: 'solution', children: asFlowNodes(node.children) }));

export default function PuzzlePlayer({ puzzle, onSolved }: PuzzlePlayerProps) {
  const t = useTranslations('ChessPuzzles');
  const attempt = usePuzzleAttempt(puzzle);
  const [showSolution, setShowSolution] = useState(false);
  const [dialog, setDialog] = useState<'help' | 'confirm' | 'unsolved' | null>(null);
  const [toast, setToast] = useState<{ solved: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const canPlay = attempt.pendingPaths.length === 0;
  const close = () => setDialog(null);

  const reset = () => {
    attempt.reset();
    setShowSolution(false);
    close();
  };

  const evaluate = async () => {
    if (submitting) return;
    setSubmitting(true);
    close();
    const solved = attempt.isSolved();
    setToast({ solved });
    setTimeout(() => setToast(null), 3000);
    if (solved) await onSolved(puzzle.id);
    setSubmitting(false);
  };

  return (
    <div>
      {puzzle.description && (
        <p className="mb-4 rounded-xl border border-slate-300 bg-slate-50 p-4 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          {puzzle.description}
        </p>
      )}

      {toast && (
        <div role="status" className="fixed left-1/2 top-4 z-40 -translate-x-1/2">
          <div className={`rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${toast.solved ? 'bg-emerald-700' : 'bg-red-600'}`}>
            {toast.solved ? t('feedback.solved') : t('player.feedback.confirmWrong')}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="order-2 flex min-h-0 min-w-0 flex-col rounded-xl border border-slate-300 p-3 xl:order-1 dark:border-slate-700">
          <div className="mb-2 flex items-start justify-between gap-2">
            <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
              {showSolution
                ? t('player.instruction.solutionTreeCorrect')
                : t(canPlay ? 'player.instruction.playMove' : 'player.instruction.selectGeneratedNode')}
            </p>
            <div className="flex items-center gap-1.5">
              <button type="button" className={`${button} w-11 !px-0`} onClick={() => setDialog('help')} title={t('player.actions.help')} aria-label={t('player.actions.help')}>
                <CircleHelp size={16} />
              </button>
              <button type="button" className={`${button} w-11 !px-0`} onClick={reset} title={t('player.actions.reset')} aria-label={t('player.actions.reset')}>
                <RotateCcw size={16} />
              </button>
            </div>
          </div>

          <div className="mb-3 flex-1 overflow-y-auto">
            <UserTreeGraph
              nodes={showSolution ? asFlowNodes(attempt.solutionTree) : attempt.tree}
              rootFen={puzzle.initialFen}
              selectedPath={attempt.activePath}
              openPaths={showSolution ? [] : attempt.pendingPaths}
              onSelect={showSolution ? undefined : attempt.select}
              onDelete={showSolution ? undefined : attempt.remove}
            />
          </div>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
            {!showSolution && (
              <button type="button" className="min-h-11 text-xs text-slate-600 hover:underline dark:text-slate-400" onClick={() => setShowSolution(true)}>
                {t('player.actions.solution')}
              </button>
            )}
            <button
              type="button"
              className={`${confirmButton} ml-auto`}
              onClick={() => setDialog(canPlay ? 'confirm' : 'unsolved')}
              disabled={submitting || attempt.userDepth === 0}
            >
              <Check size={16} />
              {t('player.actions.verify')}
            </button>
          </div>
        </div>

        <div className={`order-1 min-w-0 overflow-hidden rounded-xl border border-slate-300 xl:order-2 dark:border-slate-700 ${canPlay ? '' : 'pointer-events-none opacity-90'}`}>
          <ChessBoard
            key={`${attempt.fen}-${attempt.userDepth}-${attempt.pendingPaths.length}`}
            initialFen={attempt.fen}
            showPanels={false}
            onMove={(move) => void attempt.play(move.uci, move.fen)}
          />
        </div>
      </div>

      <ChessDialog open={dialog === 'unsolved'} onClose={close} title={t('player.actions.warning')}>
        <p className="mb-4 text-sm text-amber-700 dark:text-amber-200">{t('player.feedback.unsolvedCritical')}</p>
        <div className="flex justify-end">
          <button type="button" className={button} onClick={close}>{t('player.actions.close')}</button>
        </div>
      </ChessDialog>

      <ChessDialog open={dialog === 'help'} onClose={close} title={t('player.actions.help')}>
        <ol className="mb-4 list-decimal space-y-2 pl-5 text-sm">
          {(['step1', 'step2', 'step3', 'step4', 'step5'] as const).map((step) => (
            <li key={step}>{t(`player.help.${step}`)}</li>
          ))}
        </ol>
        <div className="flex justify-end">
          <button type="button" className={button} onClick={close}>{t('player.actions.close')}</button>
        </div>
      </ChessDialog>

      <ChessDialog open={dialog === 'confirm'} onClose={close} title={t('player.confirmPrompt')}>
        <div className="flex justify-end gap-2">
          <button type="button" className={`${button} w-11 !px-0`} onClick={close} title={t('player.actions.cancel')} aria-label={t('player.actions.cancel')}>
            <X size={16} />
          </button>
          <button type="button" className={`${confirmButton} w-11 !px-0`} onClick={() => void evaluate()} title={t('player.actions.confirm')} aria-label={t('player.actions.confirm')}>
            <Check size={16} />
          </button>
        </div>
      </ChessDialog>
    </div>
  );
}
