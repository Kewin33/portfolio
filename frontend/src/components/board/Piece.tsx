import { ChessBishop, ChessKing, ChessKnight, ChessPawn, ChessQueen, ChessRook } from 'lucide-react';
import type { PieceType } from '@/lib/board';

const ICONS = { k: ChessKing, q: ChessQueen, r: ChessRook, b: ChessBishop, n: ChessKnight, p: ChessPawn };

/** The icons are open outlines. These shapes behind them make the pieces solid. */
const BODIES: Partial<Record<PieceType, string>> = {
  q: 'M7 18 4 9l1.6-.8 2.6 3.4 1.5.2 1.8-5.9h1l1.5 5.9 1.8-.2 2.6-3.4L20 9l-3 9z',
  r: 'M6 4v3a2 2 0 0 0 2 2l-1 9h10l-1-9a2 2 0 0 0 2-2V4z',
  n: 'M16.5 18c1-2 2.5-5 2.5-9a7 7 0 0 0-7-7H6.635a1 1 0 0 0-.768 1.64L7 5l-2.32 5.802a2 2 0 0 0 .95 2.526l2.87 1.456L7 18z',
  p: 'M9.5 10 8 18h8l-1.5-8z',
};

export default function Piece({ type, color = 'w', className = '' }: { type: PieceType; color?: 'w' | 'b'; className?: string }) {
  const Icon = ICONS[type];
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={`drop-shadow-md ${color === 'w' ? 'fill-white stroke-slate-800' : 'fill-slate-800 stroke-slate-200'} ${className}`}>
      {BODIES[type] && <path d={BODIES[type]} stroke="none" />}
      <Icon width={24} height={24} strokeWidth={color === 'w' ? 1.3 : 1} className="fill-inherit stroke-inherit" />
    </svg>
  );
}
