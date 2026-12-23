"use client";

import { useSeason } from '@/lib/season';

export type Mood = 'idle' | 'think' | 'sleep' | 'happy' | 'lost';

const COLORS: Record<string, string> = { b: '#a16207', d: '#713f12', l: '#ca8a04', k: '#0f172a', w: '#f8fafc', o: '#fb923c', p: '#fda4af', r: '#dc2626', y: '#facc15' };

/** Sixteen by sixteen pixels in three parts that move on their own. */
const BODY = ['', '', '', '', '', '', '', '...bbbbbbbbb', '..bblbbbbbbb', '.bblbbbbbbbb', '.bbbbbbbbbbb', '.bbbbbbbbbb', '..ddbbbbbb', '...ddddd'];
const LEGS = ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '....o...o', '...oo..oo'];
const HEAD = ['', '.........dd', '........bbbb', '.......bbbbbb', '.......bbbEbb', '.......bbbEbbooo', '.......bbpbb...o', '.......bbbbb'];
const HAT = ['.........rr..w', '........rrrrr', '.......wwwwww'];
const CROWN = ['.......y.y.y', '.......yyyyy'];

/** Equal pixels in a row become one rectangle. */
const pixels = (art: string[], eye: string) =>
  art.flatMap((row, y) =>
    [...row.matchAll(/([a-zE])\1*/g)].map((run) => (
      <rect key={`${run.index}-${y}`} x={run.index} y={y} width={run[0].length} height={1} fill={COLORS[run[1] === 'E' ? eye : run[1]]} className={run[1] === 'E' ? 'kiwin-eye' : undefined} />
    ))
  );

/** The mascot. Decoration only: whoever shows it says in words what is going on. */
export default function Kiwin({ mood = 'idle', className = 'h-10 w-10' }: { mood?: Mood; className?: string }) {
  const season = useSeason();
  const top = mood === 'happy' ? CROWN : season === 'christmas' ? HAT : null;
  return (
    <svg aria-hidden viewBox="0 -3 16 19" shapeRendering="crispEdges" className={`kiwin kiwin-${mood} overflow-visible ${className}`}>
      <g>{pixels(LEGS, 'k')}</g>
      <g className="kiwin-body">
        {pixels(BODY, 'k')}
        <g className="kiwin-head">
          {/* Closed eyes are one dark pixel instead of two. */}
          {pixels(mood === 'sleep' ? HEAD.map((row, y) => (y === 4 ? row.replace('E', 'b') : row)) : HEAD, 'k')}
          {top && <g transform="translate(0 -1)">{pixels(top, 'k')}</g>}
        </g>
      </g>
      {mood === 'sleep' && <text x="13" y="1" className="kiwin-z fill-current text-[4px] font-bold">z</text>}
    </svg>
  );
}
