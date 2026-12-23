'use client';

import { useEffect, useMemo } from 'react';
import { Chessboard } from 'react-chessboard';
import { useTranslations } from 'next-intl';
import { Color, PieceSymbol } from 'chess.js';
import { PIECES, type Piece } from '@/components/chess/chessBoardModel';

const PIECE_SYMBOLS: Record<Color, Record<PieceSymbol, string>> = {
  w: { p: '♙', n: '♘', b: '♗', r: '♖', q: '♕', k: '♔' },
  b: { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' },
};

function getPieceCursor(piece: Piece): string {
  const symbol = PIECE_SYMBOLS[piece.color][piece.type];
  const fill = piece.color === 'w' ? '#60a5fa' : '#2563eb';
  const shadow = piece.color === 'w' ? '#1d4ed8' : '#1e3a8a';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><text x='16' y='22' font-size='22' text-anchor='middle' fill='${fill}' stroke='${shadow}' stroke-width='0.5'>${symbol}</text></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") 16 16, auto`;
}

interface ChessBoardPaneProps {
  currentFen: string;
  boardOrientation: 'white' | 'black';
  editMode: boolean;
  selectedPiece: Piece | null;
  onDrop: (args: { sourceSquare: string; targetSquare: string | null }) => boolean;
  onSquareClick: (args: { square: string }) => void;
  onSelectPiece: (piece: Piece | null) => void;
}

export default function ChessBoardPane({
  currentFen,
  boardOrientation,
  editMode,
  selectedPiece,
  onDrop,
  onSquareClick,
  onSelectPiece,
}: ChessBoardPaneProps) {
  const t = useTranslations('ChessBoard');
  const pieceCursor = useMemo(
    () => (selectedPiece ? getPieceCursor(selectedPiece) : 'auto'),
    [selectedPiece],
  );

  useEffect(() => {
    if (!editMode || !selectedPiece) {
      document.body.style.removeProperty('cursor');
      return;
    }

    document.body.style.cursor = pieceCursor;
    return () => {
      document.body.style.removeProperty('cursor');
    };
  }, [editMode, selectedPiece, pieceCursor]);

  return (
    <div
      className={`mx-auto flex w-full min-w-0 max-w-[min(680px,max(310px,calc(100dvh-19rem)))] flex-col gap-4 ${
        editMode && selectedPiece ? 'piece-cursor-active' : ''
      }`}
      style={{ ['--piece-cursor' as string]: pieceCursor }}
    >
      <div className="aspect-square w-full shadow-2xl rounded-lg overflow-hidden border-4 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <Chessboard
          options={{
            position: currentFen,
            onPieceDrop: onDrop,
            onSquareClick,
            boardOrientation,
            darkSquareStyle: { backgroundColor: '#779556' },
            lightSquareStyle: { backgroundColor: '#ebecd0' },
          }}
        />
      </div>

      {editMode && (
        <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow border border-slate-200 dark:border-slate-700 flex flex-wrap gap-2 justify-center">
          {PIECES.map((piece) => {
            const isSelected =
              selectedPiece?.type === piece.type && selectedPiece?.color === piece.color;
            const name = t('palette.piece', {
              color: t(`palette.colors.${piece.color}`),
              piece: t(`promotion.pieces.${piece.type}`),
            });
            return (
              <button
                key={`${piece.color}-${piece.type}`}
                type="button"
                className={`h-11 w-11 rounded border p-1 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 ${
                  isSelected ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/40' : 'border-transparent'
                }`}
                onClick={() => onSelectPiece(isSelected ? null : piece)}
                aria-label={name}
                aria-pressed={isSelected}
                title={name}
              >
                <img
                  src={`https://lichess1.org/assets/_L6mN02/piece/cburnett/${piece.color}${piece.type.toUpperCase()}.svg`}
                  alt=""
                />
              </button>
            );
          })}

          <button
            type="button"
            className={`flex h-11 w-11 items-center justify-center rounded border font-bold text-red-600 hover:bg-slate-100 dark:text-red-400 dark:hover:bg-slate-700 ${
              selectedPiece === null ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-transparent'
            }`}
            onClick={() => onSelectPiece(null)}
            aria-label={t('palette.remove')}
            aria-pressed={selectedPiece === null}
            title={t('palette.remove')}
          >
            X
          </button>
        </div>
      )}

      <style jsx global>{`
        .piece-cursor-active,
        .piece-cursor-active *,
        .piece-cursor-active *:hover,
        .piece-cursor-active *:active {
          cursor: var(--piece-cursor) !important;
        }
      `}</style>
    </div>
  );
}
