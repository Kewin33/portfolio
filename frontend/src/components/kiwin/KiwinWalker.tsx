"use client";

import { useEffect, useState } from 'react';
import Kiwin, { type Mood } from './Kiwin';

const SPEED = 62; // pixels a second
export const STILL = 'kiwin-still';

type Walk = { x: number; left: boolean; mood: Mood; time: number };
const HOME: Walk = { x: 0, left: false, mood: 'idle', time: 0 };

/** Kiwin on his way along the lower edge of the window. A click asks him something. */
export default function KiwinWalker({ stay, onClick }: { /** He waits beside his button. */ stay: boolean; onClick: () => void }) {
  const [walk, setWalk] = useState<Walk>(HOME);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let x = 0;
    const goTo = (target: number) => {
      const time = (Math.abs(target - x) / SPEED) * 1000;
      setWalk({ x: target, left: target > x, mood: 'walk', time });
      x = target;
      timer = setTimeout(rest, time);
    };
    const rest = () => {
      const dice = Math.random();
      const mood: Mood = dice < 0.35 ? 'think' : dice < 0.5 ? 'happy' : dice < 0.6 ? 'sleep' : 'idle';
      setWalk((w) => ({ ...w, mood, time: 0 }));
      timer = setTimeout(next, mood === 'sleep' ? 6000 : 1800 + Math.random() * 2600);
    };
    const next = () => {
      const still = localStorage.getItem(STILL) || matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Somebody is reading elsewhere or typing: no reason to wander about.
      if (document.hidden || still || document.activeElement?.matches('input, textarea')) {
        timer = setTimeout(next, 3000);
        if (still) setWalk(HOME);
        return;
      }
      const room = Math.max(0, Math.min(window.innerWidth - 260, 900));
      goTo(Math.random() < 0.3 ? 0 : Math.round(Math.random() * room));
    };
    timer = setTimeout(stay ? () => setWalk((w) => ({ ...HOME, time: w.x ? 500 : 0 })) : next, stay ? 0 : 2500);
    return () => clearTimeout(timer);
  }, [stay]);

  return (
    <button
      type="button"
      // The button with the words does the same for keyboards and screen readers.
      tabIndex={-1}
      aria-hidden
      onClick={onClick}
      style={{ transform: `translateX(${-walk.x}px)`, transition: `transform ${walk.time}ms linear` }}
      // On a phone he would stand in front of buttons, so taps go through him.
      className="pointer-events-none fixed bottom-0.5 right-[9.75rem] z-40 text-slate-700 sm:pointer-events-auto drop-shadow-md dark:text-slate-200"
    >
      <span className={`block ${walk.left ? '-scale-x-100' : ''}`}><Kiwin mood={walk.mood} className="h-[76px] w-16 sm:h-24 sm:w-20" /></span>
    </button>
  );
}
