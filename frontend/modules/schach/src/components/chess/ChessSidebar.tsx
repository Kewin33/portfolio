'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Menu } from 'lucide-react';
import { useTranslations } from 'next-intl';
import BoardMenu from '@/components/chess/BoardMenu';
import ChessSidebarExplorerPanel from '@/components/chess/ChessSidebarExplorerPanel';
import EngineHeader from '@/components/chess/EngineHeader';
import EngineLines from '@/components/chess/EngineLines';
import MoveList from '@/components/chess/MoveList';
import { primaryButton, softButton } from '@/components/chess/styles';
import { useStockfishAnalysis } from '@/hooks/chess/useStockfishAnalysis';

interface ChessSidebarProps {
  currentFen: string;
  moves: string[];
  positionIndex: number;
  editMode: boolean;
  onGoToMove: (index: number) => void;
  onPlayUciMove: (uci: string) => boolean;
  onToggleEditMode: () => void;
  onRotateBoard: () => void;
  onReset: () => void;
}

const navButton =
  'inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-200 transition-colors hover:bg-slate-300 disabled:opacity-50 dark:bg-slate-700 dark:hover:bg-slate-600';

export default function ChessSidebar({
  currentFen,
  moves,
  positionIndex,
  editMode,
  onGoToMove,
  onPlayUciMove,
  onToggleEditMode,
  onRotateBoard,
  onReset,
}: ChessSidebarProps) {
  const t = useTranslations('ChessSidebar');
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [engineEnabled, setEngineEnabled] = useState(false);
  const [depth, setDepth] = useState(18);
  const [multiPv, setMultiPv] = useState(3);
  const analysis = useStockfishAnalysis({ fen: currentFen, enabled: engineEnabled, depth, multiPv });

  const toggleMenu = () => {
    setExplorerOpen(false);
    setMenuOpen((open) => !open);
  };

  return (
    <aside className="relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-blue-200/80 bg-white shadow-lg xl:max-w-[420px] dark:border-blue-900/70 dark:bg-slate-900">
      <EngineHeader
        analysis={analysis}
        enabled={engineEnabled}
        depth={depth}
        multiPv={multiPv}
        onToggle={() => setEngineEnabled((enabled) => !enabled)}
        onDepthChange={setDepth}
        onMultiPvChange={setMultiPv}
      />

      {engineEnabled && (
        <EngineLines lines={analysis.lines} isAnalyzing={analysis.isAnalyzing} multiPv={multiPv} />
      )}

      <div className="relative flex min-h-[220px] flex-1 flex-col border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/40">
        <MoveList moves={moves} positionIndex={positionIndex} onGoToMove={onGoToMove} />
        {menuOpen && (
          <BoardMenu
            editMode={editMode}
            onToggleEditMode={onToggleEditMode}
            onRotateBoard={onRotateBoard}
            onReset={() => {
              onReset();
              setMenuOpen(false);
            }}
            onClose={() => setMenuOpen(false)}
          />
        )}
      </div>

      {explorerOpen && (
        <ChessSidebarExplorerPanel
          currentFen={currentFen}
          onPlayUciMove={onPlayUciMove}
          onClose={() => setExplorerOpen(false)}
        />
      )}

      <div className="grid grid-cols-4 gap-2 p-4">
        <button
          type="button"
          onClick={() => onGoToMove(positionIndex - 1)}
          disabled={positionIndex <= 0}
          className={navButton}
          aria-label={t('actions.previous')}
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onGoToMove(positionIndex + 1)}
          disabled={positionIndex >= moves.length}
          className={navButton}
          aria-label={t('actions.next')}
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={toggleMenu}
          className={menuOpen ? primaryButton : softButton}
          aria-label={t('actions.menu')}
          aria-expanded={menuOpen}
        >
          <Menu className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setExplorerOpen((open) => !open)}
          className={explorerOpen ? primaryButton : softButton}
          aria-label={t('actions.openingExplorer')}
          aria-expanded={explorerOpen}
          title={t('titles.openingExplorerTablebase')}
        >
          <BookOpen className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
