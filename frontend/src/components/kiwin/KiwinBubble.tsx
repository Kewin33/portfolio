"use client";

import { useEffect, useEffectEvent, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/routing';

const QUIET = 'kiwin-quiet';
const DELAY = 7000;
const READING = 10000;
const PLACES = ['projects', 'cv', 'chess', 'play'] as const;

/** One sentence for a few seconds, once per visit. Closing it means never again. */
export default function KiwinBubble({ onOpen, onTalk }: { onOpen: () => void; onTalk: (talking: boolean) => void }) {
  const t = useTranslations('Kiwin');
  const path = usePathname();
  const [place, setPlace] = useState<string | null>(null);

  useEffect(() => {
    // The board explains itself.
    if (path === '/home' || localStorage.getItem(QUIET) || sessionStorage.getItem(QUIET)) return;
    const timer = setTimeout(() => {
      // Never interrupt somebody who is typing.
      if (document.activeElement?.matches('input, textarea')) return;
      sessionStorage.setItem(QUIET, '1');
      setPlace(PLACES.find((p) => path.startsWith(`/${p}`)) ?? 'other');
    }, DELAY);
    return () => clearTimeout(timer);
  }, [path]);

  // He stands still while he talks.
  const tell = useEffectEvent(onTalk);
  useEffect(() => {
    if (!place) return;
    tell(true);
    const timer = setTimeout(() => setPlace(null), READING);
    return () => {
      clearTimeout(timer);
      tell(false);
    };
  }, [place]);

  if (!place) return null;
  return (
    <div role="status" className="ui-modal fixed bottom-[104px] right-4 z-40 flex max-w-[17rem] items-start rounded-2xl rounded-br-sm border border-slate-200 bg-white text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <button type="button" onClick={() => { setPlace(null); onOpen(); }} className="flex-1 py-3 pl-4 text-left leading-snug">{t(`says.${place}`)}</button>
      <button type="button" aria-label={t('quiet')} onClick={() => { localStorage.setItem(QUIET, '1'); setPlace(null); }} className="flex h-11 w-11 shrink-0 items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"><X size={16} /></button>
    </div>
  );
}
