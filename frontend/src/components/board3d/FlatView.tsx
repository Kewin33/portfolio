"use client";

import { Chess, type Square } from 'chess.js';
import { useTranslations } from 'next-intl';
import Board, { MoveDot } from '@/components/board/Board';
import Piece from '@/components/board/Piece';
import { useGame } from '@/lib/game/store';
import { signClass, SignLabel, type ViewProps } from './HomeBoard';

/** The same game without 3D: for weak devices, reduced motion or by choice. */
export default function FlatView({ signs, targets, selected, onPick }: ViewProps) {
  const names = useTranslations('Mate.pieces');
  const { positions, index } = useGame();
  const board = new Chess(positions[index].fen);
  return (
    <div className="flex h-full items-center justify-center px-3 pb-24 pt-20">
      <Board
        className="max-w-[min(38rem,calc(100dvh-15rem))]"
        tone={(square) => (square === selected ? '!bg-amber-300' : signs[square] && signs[square].kind !== 'locked' ? 'ring-2 ring-inset ring-sky-300' : '')}
        cell={(square) => {
          const piece = board.get(square as Square);
          const sign = signs[square];
          const target = targets.includes(square);
          const usable = !!sign || target || piece?.color === 'w';
          return (
            <button
              type="button"
              tabIndex={usable ? 0 : -1}
              onClick={() => onPick(square)}
              title={sign?.hint}
              aria-label={[sign?.label, square, piece && names(`${piece.color}${piece.type}`)].filter(Boolean).join(', ')}
              className={`absolute inset-0 flex items-center justify-center ${sign ? 'z-10' : ''}`}
            >
              {piece && <Piece type={piece.type} color={piece.color} className="h-[82%] w-[82%]" />}
              {target && <span className="absolute inset-0 flex items-center justify-center"><MoveDot /></span>}
              {sign && <span className={`absolute left-1/2 -translate-x-1/2 ${'aceg'.includes(square[0]) ? 'bottom-[78%]' : 'top-[78%]'} ${signClass(sign)} !px-2 !py-0.5 !text-[11px]`}><SignLabel sign={sign} /></span>}
            </button>
          );
        }}
      />
    </div>
  );
}
