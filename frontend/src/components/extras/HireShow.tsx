"use client";

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import Kiwin from '@/components/kiwin/Kiwin';

const STEPS = ['one', 'two', 'three', 'four'] as const;
const COLORS = ['#facc15', '#38bdf8', '#f472b6', '#4ade80', '#fb923c'];
/** The same confetti every time, so nothing has to be random while rendering. */
const CONFETTI = Array.from({ length: 42 }, (_, i) => ({ left: (i * 37) % 100, delay: ((i * 13) % 20) / 10, color: COLORS[i % 5] }));

/** sudo hire alex: Kiwin takes care of the paperwork. */
export default function HireShow() {
  const t = useTranslations('Terminal.hire');
  const [step, setStep] = useState(0);
  const done = step > STEPS.length;
  const box = useRef<HTMLDivElement | null>(null);

  // The show grows line by line, the terminal follows.
  useEffect(() => { box.current?.scrollIntoView({ block: 'end' }); }, [step]);

  useEffect(() => {
    if (done) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => setStep((s) => s + 1), still ? 0 : 850);
    return () => clearTimeout(timer);
  }, [step, done]);

  return (
    <div ref={box} className="my-2 scroll-mb-14">
      {STEPS.slice(0, step).map((key) => <p key={key}><span className="text-emerald-400">[ ok ]</span> {t(key)}</p>)}
      <div className="relative mt-3 flex min-h-40 flex-wrap items-end gap-x-6 gap-y-3 overflow-hidden rounded-xl bg-slate-900 p-5">
        {done && CONFETTI.map((c, i) => <span key={i} aria-hidden className="confetti absolute top-0 h-2.5 w-1.5" style={{ left: `${c.left}%`, background: c.color, animationDelay: `${c.delay}s` }} />)}
        <span className={done ? '' : 'hire-enter'}><Kiwin tie mood={done ? 'happy' : 'walk'} className="h-28 w-24" /></span>
        {done && (
          <div role="status" className="ui-modal relative pb-2">
            <p className="text-3xl font-extrabold tracking-tight text-amber-300">{t('hired')}</p>
            <p className="mt-1 max-w-xs font-sans text-slate-200">{t('text')}</p>
            <a href="mailto:qingzhi1002@gmail.com?subject=sudo%20hire%20alex" className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-amber-300 px-4 font-sans font-semibold text-slate-950 transition-colors hover:bg-amber-200">{t('mail')}</a>
          </div>
        )}
      </div>
    </div>
  );
}
