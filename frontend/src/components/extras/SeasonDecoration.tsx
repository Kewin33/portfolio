"use client";

import { useSeason, type Season } from '@/lib/season';
import SeasonSky from './SeasonSky';

const BULBS = {
  christmas: ['#dc2626', '#f59e0b', '#16a34a', '#2563eb', '#f59e0b', '#dc2626'],
  newYear: ['#fbbf24', '#f8fafc', '#fbbf24', '#38bdf8', '#fbbf24', '#f472b6'],
};
const TILE = 240;

/** Height of the sagging wire at a point of the tile. */
const sag = (x: number) => 4 + 22 * (1 - ((x - TILE / 2) / (TILE / 2)) ** 2);

function Garland({ season }: { season: NonNullable<Season> }) {
  return (
    <svg className="absolute inset-x-0 top-14 h-12 w-full overflow-visible">
      <defs>
        <pattern id="garland" width={TILE} height={48} patternUnits="userSpaceOnUse">
          <path d={`M0 4 Q${TILE / 2} 48 ${TILE} 4`} strokeWidth={season === 'christmas' ? 3 : 1.5} className={`fill-none ${season === 'christmas' ? 'stroke-green-800 dark:stroke-green-600' : 'stroke-slate-400 dark:stroke-slate-500'}`} />
          {BULBS[season].map((color, i) => {
            const x = 20 + i * 40;
            return (
              <g key={i} transform={`translate(${x} ${sag(x)})`}>
                <circle cy={8} r={9} fill={color} className="season-glow" style={{ animationDelay: `${(i % 3) * 0.7}s` }} />
                {season === 'christmas'
                  ? <path d="M-2 0h4v3h-4zM0 3c4 0 5 4 4 7s-3 5-4 6c-1-1-3-3-4-6s0-7 4-7z" fill={color} />
                  : <path d="M0 1l2 5 5 .4-4 3.3 1.3 5L0 12l-4.3 2.7L-3 9.7l-4-3.3 5-.4z" fill={color} className="stroke-slate-500/50" strokeWidth={0.5} />}
              </g>
            );
          })}
        </pattern>
      </defs>
      <rect width="100%" height={48} fill="url(#garland)" />
    </svg>
  );
}

/** A Santa hat on the corner of the chat button. */
const Hat = () => (
  <svg viewBox="0 0 48 40" className="absolute bottom-[42px] right-[108px] h-10 w-12 -rotate-[18deg] drop-shadow-md">
    <path d="M8 30C10 12 22 3 34 6c6 2 8 9 9 15-4-4-8-5-10-3 3 4 5 8 6 12z" fill="#dc2626" />
    <path d="M14 26C16 15 24 8 33 8" fill="none" stroke="#f87171" strokeWidth={2} strokeLinecap="round" />
    <rect x="4" y="27" width="38" height="9" rx="4.5" fill="#f8fafc" stroke="#cbd5e1" />
    <circle cx="43" cy="22" r="5" fill="#f8fafc" stroke="#cbd5e1" />
  </svg>
);

/** Lights below the header and something in the sky. Never in the way: it ignores the pointer. */
export default function SeasonDecoration() {
  const season = useSeason();
  if (!season) return null;
  return (
    <div aria-hidden className="pointer-events-none">
      {/* Hangs at the top of the page and scrolls away with it, so it never covers a text. */}
      <div className="absolute inset-x-0 top-0 z-30"><Garland season={season} /></div>
      <div className="fixed inset-0 z-[41]">
        <SeasonSky season={season} />
        {season === 'christmas' && <Hat />}
      </div>
    </div>
  );
}
