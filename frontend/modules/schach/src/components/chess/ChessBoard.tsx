'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import ChessBoardPane from '@/components/chess/ChessBoardPane';
import ChessDialog from '@/components/chess/ChessDialog';
import ChessFenPgnPanel from '@/components/chess/ChessFenPgnPanel';
import ChessSidebar from '@/components/chess/ChessSidebar';
import { button, softButton } from '@/components/chess/styles';
import { useBoardGame } from '@/components/chess/useBoardGame';

interface ChessBoardProps {
  initialFen?: string;
  onMove?: (move: { san: string; uci: string; fen: string }) => void;
  onPositionChange?: (fen: string) => void;
  /** Engine sidebar and FEN/PGN fields. Without them only the board is shown. */
  showPanels?: boolean;
  initialEditMode?: boolean;
}

export default function ChessBoard({
  initialFen,
  onMove,
  onPositionChange,
  showPanels = true,
  initialEditMode = false,
}: ChessBoardProps) {
  const t = useTranslations('ChessBoard');
  const board = useBoardGame({ initialFen, initialEditMode, onMove, onPositionChange });
  const [orientation, setOrientation] = useState<'white' | 'black'>('white');

  return (
    <div
      className={`mx-auto grid w-full max-w-[1080px] grid-cols-1 items-stretch gap-5 sm:p-4 lg:gap-8 ${
        showPanels ? 'lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]' : 'p-2'
      }`}
    >
      <ChessBoardPane
        currentFen={board.currentFen}
        boardOrientation={orientation}
        editMode={board.editMode}
        selectedPiece={board.selectedPiece}
        onDrop={board.onDrop}
        onSquareClick={board.onSquareClick}
        onSelectPiece={board.selectPiece}
      />

      {showPanels && (
        <ChessSidebar
          currentFen={board.currentFen}
          moves={board.moves}
          positionIndex={board.positionIndex}
          editMode={board.editMode}
          onGoToMove={board.goToMove}
          onPlayUciMove={board.playUciMove}
          onToggleEditMode={board.toggleEditMode}
          onRotateBoard={() => setOrientation((value) => (value === 'white' ? 'black' : 'white'))}
          onReset={board.reset}
        />
      )}

      <ChessDialog open={!!board.pendingPromotion} onClose={board.cancelPromotion} title={t('promotion.title')}>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t('promotion.subtitle')}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {(['q', 'r', 'b', 'n'] as const).map((piece) => (
            <button key={piece} type="button" onClick={() => board.applyPromotion(piece)} className={softButton}>
              {t(`promotion.pieces.${piece}`)}
            </button>
          ))}
        </div>
        <button type="button" onClick={board.cancelPromotion} className={`${button} mt-3 w-full`}>
          {t('promotion.cancel')}
        </button>
      </ChessDialog>

      {showPanels && (
        <div className="lg:col-span-2">
          <ChessFenPgnPanel
            inputFen={board.inputFen}
            inputPgn={board.inputPgn}
            onInputFenChange={board.changeFenInput}
            onInputPgnChange={board.changePgnInput}
          />
        </div>
      )}
    </div>
  );
}
