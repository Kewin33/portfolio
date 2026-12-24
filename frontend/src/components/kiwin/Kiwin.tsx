"use client";

import { useSeason } from '@/lib/season';

export type Mood = 'idle' | 'walk' | 'think' | 'sleep' | 'happy' | 'lost' | 'run' | 'carried' | 'dance';

const COLORS: Record<string, string> = { b: '#a16207', d: '#713f12', l: '#ca8a04', k: '#0f172a', w: '#f8fafc', o: '#fb923c', p: '#fda4af', r: '#dc2626', y: '#facc15' };

/** Sixteen by sixteen pixels in parts that move on their own. The numbers are rows. */
type Art = [row: number, pixels: string][];
const BODY: Art = [[7, '...bbbbbbbbb'], [8, '..bblbbbbbbb'], [9, '.bblbbbbbbbb'], [10, '.bbbbbbbbbbb'], [11, '.bbbbbbbbbb'], [12, '..ddbbbbbb'], [13, '...ddddd']];
const LEGS: Art[] = [[[14, '....o'], [15, '...oo']], [[14, '........o'], [15, '.......oo']]];
const HEAD: Art = [[1, '.........dd'], [2, '........bbbb'], [3, '.......bbbbbb'], [4, '.......bbbEbb'], [5, '.......bbbEbbooo'], [6, '.......bbpbb...o'], [7, '.......bbbbb'], [8, '........bbb']];
const HAT: Art = [[-1, '.........rr..w'], [0, '........rrrrr'], [1, '.......wwwwww']];
const CROWN: Art = [[0, '.......y.y.y'], [1, '.......yyyyy']];
const TIE: Art = [[9, '..........r'], [10, '.........rr'], [11, '.........r']];

/** Equal pixels in a row become one rectangle. The thin outline closes the gaps that a turned head would show. */
const pixels = (art: Art) =>
  art.flatMap(([y, row]) =>
    [...row.matchAll(/([a-zE])\1*/g)].map((run) => {
      const color = COLORS[run[1] === 'E' ? 'k' : run[1]];
      return <rect key={`${run.index}-${y}`} x={run.index} y={y} width={run[0].length} height={1} fill={color} stroke={color} strokeWidth={0.14} className={run[1] === 'E' ? 'kiwin-eye' : undefined} />;
    })
  );

/** The mascot. Decoration only: whoever shows it says in words what is going on. */
export default function Kiwin({ mood = 'idle', tie = false, className = 'h-10 w-10' }: { mood?: Mood; tie?: boolean; className?: string }) {
  const season = useSeason();
  const top = mood === 'dance' ? CROWN : season === 'christmas' ? HAT : null;
  // Closed eyes are one dark pixel instead of two, on plumage.
  const head = mood === 'sleep' ? HEAD.map(([y, row]): Art[number] => [y, y === 4 ? row.replace('E', 'b') : row]) : HEAD;
  return (
    <svg aria-hidden viewBox="0 -3 16 19" className={`kiwin kiwin-${mood} overflow-visible ${className}`}>
      {LEGS.map((leg, i) => <g key={i} className="kiwin-leg">{pixels(leg)}</g>)}
      <g className="kiwin-body">
        {pixels(BODY)}
        {tie && pixels(TIE)}
        <g className="kiwin-head">
          {pixels(mood === 'sleep' ? head : HEAD.map(([y, row]): Art[number] => [y, row.replace('E', 'b')]))}
          {mood !== 'sleep' && pixels([[4, '..........E'], [5, '..........E']])}
          {top && pixels(top)}
        </g>
      </g>
      {mood === 'sleep' && <text x="13" y="1" className="kiwin-z fill-current text-[4px] font-bold">z</text>}
    </svg>
  );
}
