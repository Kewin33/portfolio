"use client";

import { useLayoutEffect, useRef, useState } from 'react';
import type { CvEntry, SectionKey } from '@/lib/cv';
import { gitGraph } from '@/lib/gitGraph';

/** One colour per area, used by the line, its point, the title and the legend. */
export const AREA: Record<SectionKey, string> = {
  education: 'text-blue-700 dark:text-blue-400',
  work: 'text-emerald-700 dark:text-emerald-400',
  projects: 'text-amber-700 dark:text-amber-400',
  awards: 'text-rose-700 dark:text-rose-400',
  engagement: 'text-cyan-700 dark:text-cyan-300',
};

/** Height of the point inside its row. */
const POINT = 14;
const LEFT = 10;

/** The CV as a Git graph: studies are the main line, everything else branches off and comes back. */
export default function GitTimeline({ entries, area, today }: { entries: CvEntry[]; area: string; today: string }) {
  const list = useRef<HTMLOListElement | null>(null);
  const [size, setSize] = useState<{ rows: number[]; height: number; gap: number } | null>(null);
  const { branches, lanes } = gitGraph(entries.map((e) => ({ start: e.start, end: e.end, main: e.section === 'education' })));

  // The texts decide how tall a row is, so the lines follow the finished layout.
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () =>
      setSize({ rows: [...el.children].map((row) => (row as HTMLElement).offsetTop + POINT), height: el.offsetHeight, gap: el.offsetWidth < 560 ? 10 : 18 });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [entries]);

  const gap = size?.gap ?? 18;
  const x = (lane: number) => LEFT + lane * gap;
  const width = x(lanes - 1) + LEFT + 6;
  const dim = (e: CvEntry) => (area && e.section !== area ? 'opacity-20' : '');

  return (
    <div className="relative pt-12">
      <span className="absolute left-0 top-0 rounded-full bg-blue-700 px-3 py-1 text-sm font-semibold text-white dark:bg-blue-400 dark:text-slate-950">{today}</span>
      <div className="relative">
        {size && size.rows.length === entries.length && (
          <svg aria-hidden width={width} height={size.height + 40} className="absolute -top-10 left-0 fill-none" viewBox={`0 -40 ${width} ${size.height + 40}`}>
            <path d={`M${x(0)} ${size.rows.at(-1)} V-14`} pathLength={1} strokeWidth={4} strokeLinecap="round" className={`git-line stroke-current ${AREA.education} ${area && area !== 'education' ? 'opacity-30' : ''}`} />
            {entries.map((e, i) => {
              const { lane, until, point } = branches[i];
              if (point || lane === 0) return null;
              const y = size.rows[i];
              const side = x(lane);
              const fork = `M${x(0)} ${y + 58} C${x(0)} ${y + 28} ${side} ${y + 40} ${side} ${y + 7}`;
              if (until === null) {
                // Solid up to the newest entry, dashed from there: this goes on.
                const newest = Math.min(y, size.rows[0]) - 8;
                return (
                  <g key={e.id} strokeWidth={3} strokeLinecap="round" className={`stroke-current transition-opacity duration-300 ${AREA[e.section]} ${dim(e)}`}>
                    <path d={`${fork} V${newest}`} pathLength={1} className="git-line" />
                    <path d={`M${side} ${newest - 7} V-14`} strokeDasharray="1 8" />
                  </g>
                );
              }
              const back = size.rows[until] - 22;
              return <path key={e.id} d={`${fork} V${back + 18} C${side} ${back - 10} ${x(0)} ${back + 6} ${x(0)} ${back - 24}`} pathLength={1} strokeWidth={3} strokeLinecap="round" className={`git-line stroke-current transition-opacity duration-300 ${AREA[e.section]} ${dim(e)}`} />;
            })}
            {entries.map((e, i) => (
              <g key={e.id} className={`stroke-current transition-opacity duration-300 ${AREA[e.section]} ${dim(e)}`}>
                <path d={`M${x(branches[i].lane) + 11} ${size.rows[i]} H${width}`} strokeWidth={1.5} strokeDasharray="1 5" strokeLinecap="round" className="opacity-50" />
                <circle cx={x(branches[i].lane)} cy={size.rows[i]} r={gap > 12 ? 7 : 5} strokeWidth={3.5} className="fill-[var(--background)]" />
              </g>
            ))}
          </svg>
        )}
        <ol ref={list} className="relative">
          {entries.map((e) => (
            <li key={e.id} style={{ paddingLeft: width + 10 }} className={`min-h-16 pb-9 transition-opacity duration-300 ${dim(e)}`}>
              <p className="text-sm leading-7 tabular-nums text-slate-600 dark:text-slate-300">{e.dates}</p>
              <h3 className={`text-lg font-bold leading-snug md:text-xl ${AREA[e.section]}`}>{e.title}</h3>
              {e.place && <p className="mt-0.5 text-slate-800 dark:text-slate-100">{e.place}</p>}
              {e.description && <p className="mt-1 max-w-2xl leading-relaxed text-slate-600 dark:text-slate-300">{e.description}</p>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
