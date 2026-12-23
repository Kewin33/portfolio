"use client";

import { useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { reach, type PieceType } from '@/lib/board';
import Board, { MoveDot } from './Board';
import Piece from './Piece';

export type BoardStop = { href: string; label: string; hint: string; piece: PieceType; square: string; locked?: boolean };

/** Pages as chess pieces. The list beside the board leads to the same places in plain words. */
export default function BoardNav({ stops, list = true }: { stops: BoardStop[]; list?: boolean }) {
  const t = useTranslations('Board');
  const [active, setActive] = useState<string | null>(null);
  const bySquare = new Map(stops.map((s) => [s.square, s]));
  const current = active ? bySquare.get(active) : undefined;
  const reachable = new Set(current ? reach(current.piece, current.square, new Set(bySquare.keys())) : []);
  const on = (square: string) => ({
    onMouseEnter: () => setActive(square),
    onMouseLeave: () => setActive(null),
    onFocus: () => setActive(square),
    onBlur: () => setActive(null),
  });

  const board = (
    <nav aria-label={t('label')} className="w-full">
      <Board
        tone={(square) => (square === active ? '!bg-amber-300 dark:!bg-amber-400' : '')}
        cell={(square) => {
          const stop = bySquare.get(square);
          if (!stop) return reachable.has(square) && <MoveDot />;
          return (
            <Link
              href={stop.href}
              aria-label={`${stop.label}: ${stop.hint}`}
              {...on(square)}
              className={`group absolute inset-0 flex items-center justify-center rounded-md ${square === active ? 'z-20' : 'z-10'}`}
            >
              <Piece type={stop.piece} color={stop.locked ? 'b' : 'w'} className="h-[82%] w-[82%] transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-110 group-focus-visible:-translate-y-1.5" />
              <span className="absolute left-1/2 top-[84%] -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-white shadow-md transition-colors group-hover:bg-blue-700 dark:bg-slate-950 sm:px-2.5 sm:text-sm">
                {stop.label}
              </span>
            </Link>
          );
        }}
      />
      {/* Fixed height, so nothing jumps while the pointer moves. */}
      {!list && <p aria-hidden className="mt-4 h-6 text-center text-slate-700 dark:text-slate-200">{current?.hint ?? t('help')}</p>}
    </nav>
  );
  if (!list) return board;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,34rem)_1fr] lg:gap-16">
      {board}
      <ul className="divide-y divide-slate-200 dark:divide-slate-700">
        {stops.map((stop) => (
          <li key={stop.square}>
            <Link href={stop.href} {...on(stop.square)} className="group flex min-h-20 items-center gap-4 py-4">
              <Piece type={stop.piece} color={stop.locked ? 'b' : 'w'} className="h-10 w-10 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-xl font-semibold transition-colors group-hover:text-blue-700 dark:group-hover:text-teal-200">{stop.label}</span>
                <span className="block text-slate-600 dark:text-slate-300">{stop.hint}</span>
              </span>
              {stop.locked && <Lock size={18} role="img" aria-label={t('locked')} className="shrink-0 text-slate-500 dark:text-slate-400" />}
              <ArrowRight size={20} className="shrink-0 text-blue-700 transition-transform duration-300 group-hover:translate-x-1 dark:text-teal-200" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
