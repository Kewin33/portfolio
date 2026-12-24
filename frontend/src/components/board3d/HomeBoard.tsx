"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowLeft, Box, ExternalLink, Home, Lock, RotateCcw, Square, UserRound } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/routing';
import { useNav } from '@/components/core/SiteContext';
import Kiwin from '@/components/kiwin/Kiwin';
import { hasAccess } from '@/lib/access';
import { flatten, type NavNode } from '@/lib/navigation';
import { autoMove, legalMoves, type Place, type Sign } from '@/lib/game/rules';
import { goTo, move, openGame, restart, useGame } from '@/lib/game/store';
import FlatView from './FlatView';
import { canUse3d } from './support';

const SpaceView = dynamic(() => import('./SpaceView'), { ssr: false });

export type SignText = { label: string; hint: string; kind: Sign['kind'] };
export type ViewProps = {
  signs: Record<string, SignText>;
  /** Squares the chosen piece can go to. */
  targets: string[];
  selected: string | null;
  onPick: (square: string) => void;
  onDrop: (from: string, to: string) => boolean;
};

/** The first level in the order of the pieces that carry it, see FIRST in the rules. */
const ORDER = ['/cv', '/projects', '/play'];

/** The home page: every move with a sign leads one level deeper. */
export default function HomeBoard() {
  const t = useTranslations('HomeBoard');
  const locale = useLocale() as 'de' | 'en';
  const router = useRouter();
  const { nav, role } = useNav();
  const { positions, index } = useGame();
  const position = positions[index];
  const [selected, setSelected] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const [flat, setFlat] = useState<boolean | null>(null);
  const stage = useRef<HTMLDivElement | null>(null);
  const names = useMemo(() => new Map(flatten(nav).map((n) => [n.href, n])), [nav]);

  const places = useMemo(() => {
    // Nobody needs a sign that he may not use. Empty areas are in the site map for the admin only.
    const place = (n: NavNode): Place => ({ id: n.href, page: !n.group, locked: !!n.soon, children: (n.children ?? []).filter((c) => hasAccess(role, c.access)).map(place) });
    return ORDER.flatMap((href) => nav.filter((n) => n.href === href)).map(place);
  }, [nav, role]);
  useEffect(() => openGame(places), [places]);
  useEffect(() => queueMicrotask(() => setFlat(!canUse3d())), []);

  // The back button of the browser takes back a move, too.
  useEffect(() => {
    const onPop = () => {
      const wanted = /^#(\d+)$/.exec(window.location.hash);
      setSelected(null);
      goTo(wanted ? Number(wanted[1]) : 0);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (!position || flat === null) return <div className="h-[calc(100dvh-3.5rem)] bg-blue-100 dark:bg-slate-950" />;

  const text = (sign: Sign): SignText => {
    if (sign.kind === 'more' || sign.kind === 'back' || sign.kind === 'home') return { label: t(sign.kind), hint: t(`${sign.kind}Hint`), kind: sign.kind };
    const node = names.get(sign.id);
    const label = node?.label[locale] ?? sign.id;
    if (sign.kind === 'open') return { label: t('open', { name: label }), hint: node?.hint[locale] ?? '', kind: sign.kind };
    return { label, hint: node?.hint[locale] ?? '', kind: sign.kind };
  };
  const signs = Object.fromEntries(Object.entries(position.signs).map(([square, sign]) => [square, text(sign)]));
  const targets = selected ? legalMoves(position.fen, selected).map((m) => m.to) : [];

  const go = (from: string, to: string) => {
    if (!move(from, to)) return false;
    setSelected(null);
    setNotice('');
    window.history.pushState(null, '', `#${index + 1}`);
    return true;
  };
  const leave = async (href: string) => {
    router.prefetch(href);
    // The board shrinks towards its button in the header.
    await stage.current?.animate([{ transform: 'none', opacity: 1, borderRadius: '0' }, { transform: 'scale(0.04)', opacity: 0.2, borderRadius: '40%' }], { duration: 480, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'forwards' }).finished.catch(() => {});
    router.push(href);
  };
  const pick = (square: string) => {
    if (selected && targets.includes(square as never)) return void go(selected, square);
    const sign = position.signs[square];
    if (sign?.kind === 'open') return void leave(sign.id);
    if (sign?.kind === 'locked') {
      const node = names.get(sign.id);
      return setNotice(t('soon', { name: node?.label[locale] ?? '' }));
    }
    if (sign) {
      const best = autoMove(position.fen, square);
      return void (best && go(square, best.to));
    }
    setNotice('');
    setSelected(square !== selected && legalMoves(position.fen, square).length ? square : null);
  };
  const reset = () => {
    setSelected(null);
    setNotice('');
    restart();
    window.history.replaceState(null, '', window.location.pathname);
  };

  const View = flat ? FlatView : SpaceView;
  const button = 'pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-xl border border-blue-300 bg-white/80 px-4 font-medium text-slate-900 backdrop-blur transition-colors hover:border-blue-600 hover:bg-white disabled:opacity-40 dark:border-sky-300/40 dark:bg-slate-950/70 dark:text-white dark:hover:border-sky-300 dark:hover:bg-slate-900';
  const stuck = !position.won && Object.keys(position.signs).length === 0;

  return (
    <div className="h-[calc(100dvh-3.5rem)] overflow-hidden bg-blue-100 text-slate-900 dark:bg-slate-950 dark:text-white">
      <h1 className="sr-only">{t('title')}</h1>
      <div ref={stage} className="stage-enter relative h-full origin-[calc(100%-1.75rem)_-1.75rem] overflow-hidden">
        <View signs={signs} targets={targets} selected={selected} onPick={pick} onDrop={go} />

        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center gap-2 sm:inset-x-5 sm:top-5">
          <Link href="/" className={button}><UserRound size={18} />{names.get('/')?.label[locale]}</Link>
          <button type="button" onClick={reset} disabled={index === 0} className={button}><RotateCcw size={18} />{t('reset')}</button>
          <p aria-live="polite" className={position.path.length ? 'order-last rounded-xl bg-white/70 px-3 py-2 text-sm dark:bg-slate-950/60 sm:order-none sm:text-base' : 'sr-only'}>
            {[t('home'), ...position.path.map((id) => names.get(id)?.label[locale] ?? id)].join(' / ')}
          </p>
          <button type="button" onClick={() => setFlat(!flat)} aria-label={t(flat ? 'to3d' : 'to2d')} title={t(flat ? 'to3d' : 'to2d')} className={`${button} ml-auto !px-3`}>{flat ? <Box size={18} /> : <Square size={18} />}</button>
        </div>

        <p role="status" className="pointer-events-none absolute inset-x-4 bottom-24 max-sm:bottom-auto max-sm:top-32 mx-auto w-fit max-w-md rounded-xl bg-white/80 px-4 py-2 text-center text-slate-800 empty:hidden dark:bg-slate-950/70 dark:text-sky-100">
          {notice || (stuck ? t('stuck') : index === 0 ? t('help') : '')}
        </p>

        {position.won && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50 p-4">
            <div className="flex max-w-md flex-col items-center gap-4 rounded-3xl bg-white p-8 text-center ring-1 ring-sky-300/40 dark:bg-slate-900">
              <Kiwin mood="happy" className="h-24 w-24" />
              <p className="text-2xl font-bold">{t('won')}</p>
              <p className="text-slate-700 dark:text-slate-300">{t('wonText')}</p>
              <button type="button" autoFocus onClick={reset} className={button}>{t('reset')}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** A sign, the same on both boards. */
export function SignLabel({ sign }: { sign: SignText }) {
  return (
    <>
      {sign.kind === 'home' && <Home size={14} aria-hidden />}
      {sign.kind === 'back' && <ArrowLeft size={14} aria-hidden />}
      <span className="max-w-[9.5rem] truncate sm:max-w-[13rem]">{sign.label}</span>
      {sign.kind === 'locked' && <Lock size={12} aria-hidden />}
      {sign.kind === 'open' && <ExternalLink size={13} aria-hidden />}
    </>
  );
}

const SIGN: Record<Sign['kind'], string> = {
  open: 'border-amber-500 bg-amber-300 text-slate-950 hover:bg-amber-200 dark:border-amber-200',
  go: 'border-blue-400 bg-white text-slate-900 hover:border-blue-700 hover:bg-blue-50 dark:border-sky-300/70 dark:bg-slate-950/85 dark:text-white dark:hover:border-sky-200 dark:hover:bg-sky-900',
  more: 'border-blue-400 bg-white text-slate-900 hover:border-blue-700 hover:bg-blue-50 dark:border-sky-300/70 dark:bg-slate-950/85 dark:text-white dark:hover:border-sky-200 dark:hover:bg-sky-900',
  back: 'border-blue-700 bg-blue-700 text-white hover:bg-blue-800 dark:border-sky-200 dark:bg-sky-200 dark:text-slate-950 dark:hover:bg-white',
  home: 'border-blue-700 bg-blue-700 text-white hover:bg-blue-800 dark:border-sky-200 dark:bg-sky-200 dark:text-slate-950 dark:hover:bg-white',
  locked: 'border-slate-400 bg-slate-200 text-slate-700 dark:border-slate-500 dark:bg-slate-800/90 dark:text-slate-200',
};

export const signClass = (sign: SignText) =>
  `inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-3 py-1 text-[13px] font-semibold shadow-lg transition-colors sm:text-sm ${SIGN[sign.kind]}`;
