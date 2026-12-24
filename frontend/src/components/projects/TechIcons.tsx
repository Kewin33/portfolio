'use client';

import type { SyntheticEvent } from 'react';
import Image from 'next/image';
import {
  AudioLines, AudioWaveform, Binary, Boxes, Cable, ChartLine, ClipboardCheck, Crown, Drama, Flame, GitFork, Globe, KeyRound, Languages, Layers,
  LocateFixed, LockKeyhole, Map, Navigation, PaintBucket, Radar, Radio, Repeat, Shield, Sigma, Swords, Timer, TrendingDown, Wrench, type LucideIcon,
} from 'lucide-react';
import { techLabel, techLogo, techTone } from '@/lib/techLabel';

/** Methods and tools without a logo of their own get a sign for what they do. */
const SIGNS: Record<string, LucideIcon> = {
  'Stockfish (WASM)': Crown,
  pgvector: Boxes,
  Whisper: AudioLines,
  'multilingual-e5': Languages,
  Playwright: Drama,
  AlphaZero: Swords,
  'Monte Carlo Tree Search': GitFork,
  'Reinforcement Learning': Repeat,
  WebSockets: Cable,
  FHE: LockKeyhole,
  CKKS: Binary,
  Perseus: Shield,
  HEAT: Flame,
  'lm-eval': ClipboardCheck,
  Nav2: Navigation,
  'SLAM Toolbox': Map,
  AMCL: LocateFixed,
  Gazebo: Globe,
  RPLIDAR: Radar,
  Matplotlib: ChartLine,
  Autograd: Sigma,
  Adam: TrendingDown,
  'Flood Fill': PaintBucket,
  'Time of Flight': Timer,
  'I²C': Cable,
  PWM: AudioWaveform,
  'Set Cover': Layers,
  jose: KeyRound,
  Ably: Radio,
};

const ON_CARD = 5;

/** Moves a name back into the window if its icon sits at the edge. */
function keepInside({ currentTarget }: SyntheticEvent<HTMLElement>) {
  const name = currentTarget.lastElementChild as HTMLElement;
  name.style.marginLeft = '0px';
  const { left, right } = name.getBoundingClientRect();
  name.style.marginLeft = `${Math.max(8 - left, 0) || Math.min(document.documentElement.clientWidth - 8 - right, 0)}px`;
}

function Sign({ skill, size }: { skill: string; size: number }) {
  const logo = techLogo(skill);
  if (logo) return <Image src={logo} alt="" width={size} height={size} style={{ width: size, height: size }} className={`object-contain ${techTone(logo)}`} />;
  const Icon = SIGNS[skill] ?? Wrench;
  return <Icon size={size} strokeWidth={1.75} aria-hidden className="text-slate-700 dark:text-slate-200" />;
}

/** On cards: the first icons, logos before signs. `all`: every tool, its name appears on hover, focus or tap. */
export function TechIcons({ skills, all = false }: { skills: string[]; all?: boolean }) {
  const sorted = [...skills.filter(techLogo), ...skills.filter((s) => !techLogo(s))];
  if (!all) {
    const rest = sorted.length - ON_CARD;
    return (
      <span className="flex flex-wrap items-center gap-2.5">
        {sorted.slice(0, ON_CARD).map((skill) => (
          <span key={skill} role="img" aria-label={techLabel(skill)} title={techLabel(skill)}><Sign skill={skill} size={22} /></span>
        ))}
        {rest > 0 && <span className="text-xs font-medium text-slate-600 dark:text-slate-300">+{rest}</span>}
      </span>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-2.5">
      {sorted.map((skill) => (
        <span key={skill} role="img" aria-label={techLabel(skill)} tabIndex={0} onMouseEnter={keepInside} onFocus={keepInside} className="group/tech relative grid h-12 w-12 place-items-center rounded-xl bg-slate-100 dark:bg-slate-800">
          <Sign skill={skill} size={26} />
          <span aria-hidden className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-sm text-white shadow-lg group-hover/tech:block group-focus/tech:block dark:bg-slate-100 dark:text-slate-900">{techLabel(skill)}</span>
        </span>
      ))}
    </span>
  );
}
