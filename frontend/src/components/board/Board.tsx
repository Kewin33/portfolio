import { FILES } from '@/lib/board';

type Props = {
  /** Content of a square, such as a piece inside a link or button. */
  cell: (square: string) => React.ReactNode;
  /** Extra classes for a square, such as a highlight. */
  tone?: (square: string) => string;
  flipped?: boolean;
  className?: string;
};

/** Eight by eight squares in the colours of the site. What stands on them is up to the caller. */
export default function Board({ cell, tone, flipped = false, className = '' }: Props) {
  const files = flipped ? [...FILES].reverse() : [...FILES];
  const ranks = flipped ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1];
  return (
    <div className={`grid aspect-square w-full grid-cols-8 rounded-2xl shadow-2xl shadow-blue-900/20 ring-4 ring-white/80 dark:shadow-black/40 dark:ring-teal-100/15 ${className}`}>
      {ranks.map((rank, r) =>
        files.map((file, f) => {
          const square = `${file}${rank}`;
          const dark = (r + f) % 2 === 1;
          const corner = [r === 0 && f === 0 && 'rounded-tl-2xl', r === 0 && f === 7 && 'rounded-tr-2xl', r === 7 && f === 0 && 'rounded-bl-2xl', r === 7 && f === 7 && 'rounded-br-2xl'].find(Boolean);
          return (
            <div key={square} className={`relative flex aspect-square min-w-0 items-center justify-center transition-colors duration-200 ${dark ? 'bg-[#6f9fd8] dark:bg-teal-800' : 'bg-blue-100 dark:bg-slate-300'} ${corner || ''} ${tone?.(square) ?? ''}`}>
              {f === 0 && <span aria-hidden className={`absolute left-1 top-0.5 text-[10px] font-semibold ${dark ? 'text-blue-950 dark:text-teal-100' : 'text-blue-800 dark:text-teal-900'}`}>{rank}</span>}
              {r === 7 && <span aria-hidden className={`absolute bottom-0 right-1 text-[10px] font-semibold ${dark ? 'text-blue-950 dark:text-teal-100' : 'text-blue-800 dark:text-teal-900'}`}>{file}</span>}
              {cell(square)}
            </div>
          );
        })
      )}
    </div>
  );
}

/** Marks a square that a piece can go to. */
export const MoveDot = () => <span aria-hidden className="h-1/4 w-1/4 rounded-full bg-slate-900/35 dark:bg-slate-950/45" />;
