"use client";

import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Board from '@/components/board/Board';
import { FILES } from '@/lib/board';

export type PuzzleStop = { id: string; title: string; solved: boolean };

const SIZE = 64;

/** One puzzle per square, read like a book. More than 64 puzzles fill further boards. */
export default function PuzzleBoard({ puzzles, onOpen }: { puzzles: PuzzleStop[]; onOpen: (id: string) => void }) {
  const t = useTranslations('ChessPuzzles');
  const boards = Array.from({ length: Math.ceil(puzzles.length / SIZE) }, (_, i) => puzzles.slice(i * SIZE, (i + 1) * SIZE));
  const next = puzzles.find((p) => !p.solved);

  return (
    <div className="grid justify-items-center gap-10">
      {boards.map((list, board) => {
        const at = (square: string) => (8 - Number(square[1])) * 8 + FILES.indexOf(square[0]);
        return (
          <Board
            key={board}
            className="max-w-[min(38rem,68dvh)]"
            tone={(square) => (list[at(square)]?.solved ? '!bg-emerald-400' : list[at(square)] && list[at(square)] === next ? '!bg-amber-300' : '')}
            cell={(square) => {
              const puzzle = list[at(square)];
              if (!puzzle) return null;
              const number = board * SIZE + at(square) + 1;
              return (
                <button
                  type="button"
                  title={puzzle.title}
                  onClick={() => onOpen(puzzle.id)}
                  aria-label={`${number}. ${puzzle.title}${puzzle.solved ? `, ${t('solvedMark')}` : ''}`}
                  className="absolute inset-0 flex items-center justify-center text-lg font-bold text-slate-900 transition-transform duration-200 hover:scale-125 sm:text-2xl"
                >
                  {puzzle.solved ? <Check strokeWidth={3} className="h-1/2 w-1/2" /> : <span className="flex h-3/4 w-3/4 items-center justify-center rounded-full bg-white/90 shadow">{number}</span>}
                </button>
              );
            }}
          />
        );
      })}
    </div>
  );
}
