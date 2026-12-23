"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowLeft, Box, ExternalLink, Home, Lock, Square } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { useNav } from '@/components/core/SiteContext';
import Kiwin from '@/components/kiwin/Kiwin';
import { hasAccess } from '@/lib/access';
import { flatten, type NavNode } from '@/lib/navigation';
import { autoMove, legalMoves, type Place, type Sign } from '@/lib/game/rules';
import { goTo, move, openGame, restart, useGame } from '@/lib/game/store';
import FlatView from './FlatView';
import { canUse3d } from './support';

const SpaceView = dynamic(() => import('./SpaceView'), { ssr: false });

export type SignText = { label: string; hint: string; locked: boolean; opens: boolean };
export type ViewProps = {
  signs: Record<string, SignText>;
  /** Squares the chosen piece can go to. */
  targets: string[];
  selected: string | null;
  onPick: (square: string) => void;
  onDrop: (from: string, to: string) => boolean;
};

/** The first level in the order of the pieces that carry it, see FIRST in the rules. */
const ORDER = ['/cv', '/projects', '/chess', '/about', '/studies', '/hobbies', '/music', '/sports'];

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
    const place = (n: NavNode): Place => ({ id: n.href, page: true, locked: !!n.soon || !hasAccess(role, n.access), children: (n.children ?? []).map(place) });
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

  if (!position || flat === null) return <div className="h-[calc(100dvh-3.5rem)] bg-slate-950" />;

  const text = (sign: Sign): SignText => {
    if (sign.kind === 'more') return { label: t('more'), hint: t('moreHint'), locked: false, opens: false };
    const node = names.get(sign.id);
    const label = node?.label[locale] ?? sign.id;
    if (sign.kind === 'open') return { label: t('open', { name: label }), hint: node?.hint[locale] ?? '', locked: false, opens: true };
    return { label, hint: node?.hint[locale] ?? '', locked: sign.kind === 'locked', opens: false };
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
      return setNotice(t(node?.soon ? 'soon' : 'locked', { name: node?.label[locale] ?? '' }));
    }
    if (sign) {
      const best = autoMove(position.fen, square);
      return void (best && go(square, best.to));
    }
    setNotice('');
    setSelected(square !== selected && legalMoves(position.fen, square).length ? square : null);
  };
  const step = (to: number) => {
    setSelected(null);
    setNotice('');
    goTo(to);
    window.history.replaceState(null, '', to ? `#${to}` : window.location.pathname);
  };
  const reset = () => {
    setSelected(null);
    setNotice('');
    restart();
    window.history.replaceState(null, '', window.location.pathname);
  };

  const View = flat ? FlatView : SpaceView;
  const button = 'pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-xl border border-sky-300/40 bg-slate-950/70 px-4 font-medium text-white backdrop-blur transition-colors hover:border-sky-300 hover:bg-slate-900 disabled:opacity-40';
  const stuck = !position.won && Object.keys(position.signs).length === 0;

  return (
    <div className="h-[calc(100dvh-3.5rem)] overflow-hidden bg-slate-950 text-white">
      <h1 className="sr-only">{t('title')}</h1>
      <div ref={stage} className="stage-enter relative h-full origin-[calc(100%-1.75rem)_-1.75rem] overflow-hidden">
        <View signs={signs} targets={targets} selected={selected} onPick={pick} onDrop={go} />

        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center gap-2 sm:inset-x-5 sm:top-5">
          <button type="button" onClick={reset} disabled={index === 0 && position.path.length === 0} className={button}><Home size={18} />{t('home')}</button>
          <button type="button" onClick={() => step(index - 1)} disabled={index === 0} className={button}><ArrowLeft size={18} />{t('back')}</button>
          <p aria-live="polite" className={position.path.length ? 'order-last rounded-xl bg-slate-950/60 px-3 py-2 text-sm sm:order-none sm:text-base' : 'sr-only'}>
            {[t('home'), ...position.path.map((id) => names.get(id)?.label[locale] ?? id)].join(' / ')}
          </p>
          <button type="button" onClick={() => setFlat(!flat)} aria-label={t(flat ? 'to3d' : 'to2d')} title={t(flat ? 'to3d' : 'to2d')} className={`${button} ml-auto !px-3`}>{flat ? <Box size={18} /> : <Square size={18} />}</button>
        </div>

        <p role="status" className="pointer-events-none absolute inset-x-4 bottom-20 mx-auto w-fit max-w-md rounded-xl bg-slate-950/70 px-4 py-2 text-center text-sky-100 empty:hidden sm:bottom-6">
          {notice || (stuck ? t('stuck') : index === 0 ? t('help') : '')}
        </p>

        {position.won && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="flex max-w-md flex-col items-center gap-4 rounded-3xl bg-slate-900 p-8 text-center ring-1 ring-sky-300/40">
              <Kiwin mood="happy" className="h-24 w-24" />
              <p className="text-2xl font-bold">{t('won')}</p>
              <p className="text-slate-300">{t('wonText')}</p>
              <button type="button" autoFocus onClick={reset} className={button}>{t('again')}</button>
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
      <span className="max-w-[9.5rem] truncate sm:max-w-[13rem]">{sign.label}</span>
      {sign.locked && <Lock size={12} aria-hidden />}
      {sign.opens && <ExternalLink size={13} aria-hidden />}
    </>
  );
}

export const signClass = (sign: SignText) =>
  `inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-3 py-1 text-[13px] font-semibold shadow-lg transition-colors sm:text-sm ${
    sign.opens ? 'border-amber-200 bg-amber-300 text-slate-950 hover:bg-amber-200' : sign.locked ? 'border-slate-500 bg-slate-800/90 text-slate-200' : 'border-sky-300/70 bg-slate-950/85 text-white hover:border-sky-200 hover:bg-sky-900'
  }`;
