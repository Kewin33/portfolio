"use client";

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import Kiwin, { type Mood } from './Kiwin';

const STROLL = 62; // pixels a second
const DASH = 420;
/** Distance of his nest from the right edge. */
const NEST = 148;
export const STILL = 'kiwin-still';

type Pose = { x: number; y: number; left: boolean; mood: Mood; time: number; ease: string };
type Brain = { hover: () => void; leave: () => void; pet: () => void; poke: () => void; carry: (x: number, y: number) => void; drop: () => void };
const BED: Pose = { x: 0, y: 0, left: false, mood: 'idle', time: 0, ease: 'linear' };
const SIZE = 'h-[76px] w-16 sm:h-24 sm:w-20';

/**
 * Kiwin lives in the nest beside his button and strolls along the lower edge.
 * He can be stroked, chased, carried and dropped. x counts from the nest to the left, y upwards.
 */
export default function KiwinWalker({ stay }: { /** He waits beside his button. */ stay: boolean }) {
  const t = useTranslations('Kiwin');
  const [pose, setPose] = useState<Pose>(BED);
  const [says, setSays] = useState('');
  const [hearts, setHearts] = useState(0);
  const body = useRef<HTMLDivElement | null>(null);
  const brain = useRef<Brain | null>(null);
  const press = useRef<{ x: number; y: number; dx: number; dy: number; moved: boolean } | null>(null);
  const stroke = useRef(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let quiet: ReturnType<typeof setTimeout>;
    let at = { x: 0, y: 0 };
    let catches = 0;
    let lastCatch = 0;
    let calm = true;
    const width = () => document.documentElement.clientWidth;
    const room = () => Math.max(0, Math.min(width() - NEST - 90, 900));
    const still = () => !!localStorage.getItem(STILL) || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const then = (what: () => void, ms: number) => {
      clearTimeout(timer);
      timer = setTimeout(what, ms);
    };
    const set = (next: Partial<Pose>) => {
      at = { x: next.x ?? at.x, y: next.y ?? at.y };
      setPose((p) => ({ ...p, time: 0, ease: 'linear', ...next }));
    };
    /** Where he really is, also in the middle of a step. */
    const freeze = () => {
      const box = body.current?.getBoundingClientRect();
      if (box) at = { x: width() - NEST - box.right, y: 0 };
    };
    const say = (key: string, values?: Record<string, number>) => {
      setSays(t(key, values));
      clearTimeout(quiet);
      quiet = setTimeout(() => setSays(''), 2200);
    };
    const any = (key: string, count: number) => say(`${key}.${Math.floor(Math.random() * count)}`);

    const goTo = (x: number, speed: number, after: () => void) => {
      const time = (Math.abs(x - at.x) / speed) * 1000;
      set({ x, left: x > at.x, mood: speed === DASH ? 'run' : 'walk', time });
      then(after, time);
    };
    const rest = () => {
      calm = true;
      const dice = Math.random();
      // His nest is for sleeping, the rest of the world for looking around.
      const mood: Mood = at.x < 5 ? (dice < 0.65 ? 'sleep' : 'idle') : dice < 0.45 ? 'think' : dice < 0.6 ? 'happy' : 'idle';
      set({ mood, left: at.x < 5 ? false : dice < 0.5 });
      then(next, mood === 'sleep' ? 14000 : 1800 + Math.random() * 2600);
    };
    const next = () => {
      // Somebody types or looks elsewhere: no reason to wander about.
      if (document.hidden || still() || document.activeElement?.matches('input, textarea')) {
        if (still()) set(BED);
        return then(next, 3000);
      }
      goTo(at.x > 5 && Math.random() < 0.35 ? 0 : 60 + Math.random() * Math.max(0, room() - 60), STROLL, rest);
    };

    brain.current = {
      hover() {
        if (!calm) return;
        freeze();
        set({ x: at.x, mood: 'idle' });
        clearTimeout(timer);
      },
      leave() {
        if (calm) then(next, 900);
      },
      pet() {
        set({ mood: 'happy' });
        setHearts((n) => n + 1);
        any('pet', 3);
        then(rest, 2600);
      },
      poke() {
        freeze();
        catches = Date.now() - lastCatch < 5000 ? catches + 1 : 1;
        lastCatch = Date.now();
        if (still()) {
          set({ x: at.x, mood: 'happy' });
          any('poke', 5);
          return then(rest, 1800);
        }
        if (catches % 5 === 0) {
          set({ x: at.x, mood: 'dance' });
          setHearts((n) => n + 1);
          say('caught', { count: catches });
          return then(rest, 3000);
        }
        calm = false;
        if (catches === 1) any('poke', 5);
        else say('again', { count: catches });
        // Away from where he was caught, to the side with more space.
        const far = 180 + Math.random() * 260;
        const target = at.x > room() / 2 ? at.x - far : at.x + far;
        set({ x: at.x, mood: 'happy' });
        then(() => goTo(Math.min(room(), Math.max(0, target)), DASH, rest), 260);
      },
      carry(x, y) {
        calm = false;
        clearTimeout(timer);
        if (at.y === 0) any('carry', 3);
        set({ x: Math.min(width() - NEST - 20, Math.max(-NEST + 10, x)), y: Math.max(1, y), mood: 'carried' });
      },
      drop() {
        const fall = Math.min(900, Math.sqrt(at.y) * 26);
        const home = Math.abs(at.x) < 60;
        set({ x: home ? 0 : Math.max(0, at.x), y: 0, mood: 'carried', time: fall, ease: 'cubic-bezier(0.5, 0, 0.9, 0.6)' });
        then(() => {
          calm = true;
          set({ mood: home ? 'sleep' : 'happy', left: false });
          say(home ? 'bed' : 'landed');
          then(home ? next : rest, home ? 12000 : 1600);
        }, fall);
      },
    };
    if (stay) {
      freeze();
      set({ ...BED, time: at.x > 5 ? 500 : 0 });
    } else then(next, 2500);
    return () => {
      clearTimeout(timer);
      clearTimeout(quiet);
    };
  }, [stay, t]);

  return (
    // The button beside him does everything that matters, so this toy stays out of the way of screen readers.
    <div aria-hidden className="pointer-events-none fixed bottom-0.5 z-40 text-slate-700 dark:text-slate-200" style={{ right: NEST }}>
      <Nest away={pose.x > 30 || pose.y > 30} asleep={pose.mood === 'sleep'} />
      <div
        ref={body}
        style={{ transform: `translate(${-pose.x}px, ${-pose.y}px)`, transition: pose.time ? `transform ${pose.time}ms ${pose.ease}` : 'none' }}
        onPointerEnter={(e) => e.pointerType === 'mouse' && brain.current?.hover()}
        onPointerLeave={() => {
          stroke.current = 0;
          if (!press.current) brain.current?.leave();
        }}
        onPointerDown={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          press.current = { x: e.clientX, y: e.clientY, dx: box.right - e.clientX, dy: box.bottom - e.clientY, moved: false };
          if (e.pointerType === 'mouse') e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const p = press.current;
          if (!p) {
            // Moving the mouse to and fro over him is stroking.
            stroke.current += Math.abs(e.movementX) + Math.abs(e.movementY);
            if (stroke.current > 260) {
              stroke.current = -260;
              brain.current?.pet();
            }
            return;
          }
          p.moved ||= Math.hypot(e.clientX - p.x, e.clientY - p.y) > 7;
          if (p.moved) brain.current?.carry(document.documentElement.clientWidth - NEST - e.clientX - p.dx, window.innerHeight - e.clientY - p.dy);
        }}
        onPointerUp={(e) => {
          const p = press.current;
          press.current = null;
          if (!p) return;
          if (p.moved) return brain.current?.drop();
          // On a phone he may stand in front of a button. Then the button was meant.
          const below = e.pointerType !== 'mouse' && document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest<HTMLElement>('a, button')).find(Boolean);
          if (below) below.click();
          else brain.current?.poke();
        }}
        onPointerCancel={() => { press.current = null; }}
        className="pointer-events-auto relative cursor-grab touch-pan-y select-none drop-shadow-md active:cursor-grabbing"
      >
        {says && <span className="ui-pop absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 shadow-lg dark:border-slate-600 dark:bg-slate-800 dark:text-white">{says}</span>}
        {hearts > 0 && <span key={hearts}>{[0, 1, 2, 3].map((i) => <span key={i} className="kiwin-heart absolute top-2 text-lg text-rose-500" style={{ left: `${12 + i * 22}%`, animationDelay: `${i * 130}ms` }}>♥</span>)}</span>}
        <span className={`block ${pose.left ? '-scale-x-100' : ''}`}><Kiwin mood={pose.mood} className={SIZE} /></span>
      </div>
    </div>
  );
}

/** Where he lives. While he is out, his outline shows who is missing. */
function Nest({ away, asleep }: { away: boolean; asleep: boolean }) {
  return (
    <span className="absolute inset-0">
      <span className={`absolute inset-0 transition-opacity duration-500 ${away ? 'opacity-20' : 'opacity-0'}`}><Kiwin mood="idle" className={`kiwin-outline ${SIZE}`} /></span>
      <svg viewBox="0 0 24 6" className={`absolute -inset-x-3 -bottom-1 transition-transform duration-500 ${asleep ? 'scale-105' : ''}`}>
        {[[1, 1, 22, '#ca8a04'], [0, 2, 24, '#a16207'], [1, 3, 22, '#ca8a04'], [2, 4, 20, '#854d0e'], [4, 5, 16, '#713f12']].map(([x, y, w, fill]) => <rect key={y} x={x} y={y} width={w as number} height="1.05" fill={fill as string} />)}
        {[3, 8, 14, 19].map((x, i) => <rect key={x} x={x} y={i % 2 ? 0 : 0.4} width="2" height="1" fill="#eab308" />)}
        {[5, 11, 17].map((x) => <rect key={x} x={x} y={3} width="2" height="1" fill="#facc15" />)}
      </svg>
    </span>
  );
}
