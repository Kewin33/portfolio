"use client";

import { useMemo, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { useTranslations } from 'next-intl';
import positions from '@/content/mates.json';
import Board, { MoveDot } from './Board';
import Piece from './Piece';

/** Everyone gets the same position on the same day. */
const today = () => Math.floor(Date.now() / 86_400_000) % positions.length;

/** Mate in one, taken from real games. Loaded in the browser only. */
export default function MateGame() {
  const t = useTranslations('Mate');
  const names = useTranslations('Mate.pieces');
  const [index, setIndex] = useState(today);
  const [from, setFrom] = useState<string | null>(null);
  const [played, setPlayed] = useState<{ from: string; to: string; mate: boolean } | null>(null);
  const [hint, setHint] = useState(false);
  const [solved, setSolved] = useState(0);
  const position = positions[index];

  const game = useMemo(() => {
    const chess = new Chess(position.fen);
    if (played) chess.move({ from: played.from, to: played.to, promotion: 'q' });
    return chess;
  }, [position, played]);
  const side = position.fen.split(' ')[1] as 'w' | 'b';
  const targets = new Set(from && !played ? game.moves({ square: from as Square, verbose: true }).map((m) => m.to as string) : []);

  const reset = (next = index) => {
    setIndex(next);
    setPlayed(null);
    setFrom(null);
    setHint(false);
  };
  const choose = (square: string) => {
    if (played?.mate) return;
    if (played) return reset();
    if (from && targets.has(square)) {
      const trial = new Chess(position.fen);
      trial.move({ from, to: square, promotion: 'q' });
      const mate = trial.isCheckmate();
      setPlayed({ from, to: square, mate });
      setFrom(null);
      if (mate) setSolved((n) => n + 1);
      return;
    }
    setFrom(game.get(square as Square)?.color === side && square !== from ? square : null);
  };

  const status = !played ? t(side === 'w' ? 'white' : 'black') : played.mate ? t('solved', { count: solved }) : t('wrong');
  const action = 'inline-flex min-h-12 items-center rounded-xl px-5 font-medium transition-colors';

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,30rem)_1fr] lg:gap-16">
      <Board
        flipped={side === 'b'}
        tone={(square) => {
          if (played && (square === played.from || square === played.to)) return played.mate ? '!bg-emerald-400' : '!bg-red-300';
          if (square === from || (hint && !played && square === position.move.slice(0, 2))) return '!bg-amber-300';
          return '';
        }}
        cell={(square) => {
          const piece = game.get(square as Square);
          const own = piece?.color === side && !played?.mate;
          const target = targets.has(square);
          return (
            <button
              type="button"
              // Only squares that do something are worth a stop with the Tab key.
              tabIndex={own || target ? 0 : -1}
              disabled={played?.mate}
              onClick={() => choose(square)}
              aria-label={piece ? `${square}, ${names(`${piece.color}${piece.type}`)}` : square}
              aria-pressed={own ? square === from : undefined}
              className={`absolute inset-0 flex items-center justify-center ${own || target ? 'cursor-pointer' : 'cursor-default'}`}
            >
              {piece && <Piece type={piece.type} color={piece.color} className="h-[85%] w-[85%]" />}
              {target && <span className="absolute inset-0 flex items-center justify-center"><MoveDot /></span>}
            </button>
          );
        }}
      />
      <div>
        <p aria-live="polite" className="text-2xl font-semibold">{status}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {played?.mate ? (
            <>
              <button type="button" onClick={() => reset((index + 1) % positions.length)} className={`${action} bg-blue-600 text-white hover:bg-blue-700`}>{t('next')}</button>
              <a href={position.site} target="_blank" rel="noreferrer" className={`${action} text-blue-700 underline-offset-4 hover:underline dark:text-teal-200`}>{t('game')}</a>
            </>
          ) : played ? (
            <button type="button" onClick={() => reset()} className={`${action} bg-blue-600 text-white hover:bg-blue-700`}>{t('again')}</button>
          ) : (
            <button type="button" onClick={() => setHint(true)} disabled={hint} className={`${action} border border-slate-300 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-600 dark:hover:bg-slate-800`}>{t('hint')}</button>
          )}
        </div>
      </div>
    </div>
  );
}
