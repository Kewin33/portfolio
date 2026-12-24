"use client";

import { useEffect, useEffectEvent, useState } from 'react';
import { Dialog } from 'radix-ui';
import { X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { togglePage } from '@/lib/encrypt';
import { HOTKEYS, HOTKEYS_OFF, keyFor } from '@/lib/hotkeys';
import { listen, send } from '@/lib/signals';
import { toggleTheme } from '@/lib/theme';

/** One key, one place. "?" shows them all and can switch them off. */
export default function Hotkeys() {
  const t = useTranslations('Hotkeys');
  const locale = useLocale() as 'de' | 'en';
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [off, setOff] = useState(false);

  const show = useEffectEvent(() => {
    setOff(!!localStorage.getItem(HOTKEYS_OFF));
    setOpen(true);
  });
  const run = (id: string) => {
    if (id.startsWith('/')) return router.push(id);
    if (id === 'theme') return toggleTheme();
    if (id === 'encrypt') return togglePage();
    if (id === 'language') return router.replace(path, { locale: locale === 'de' ? 'en' : 'de' });
    if (id === 'chat') return send('chat');
    send(id as 'terminal' | 'explorer' | 'palette' | 'hotkeys');
  };
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing || e.defaultPrevented) return;
    if ((e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable], [role=dialog]') || document.querySelector('[role=dialog][data-state=open]')) return;
    const key = e.key.toUpperCase();
    const hit = HOTKEYS.find((h) => keyFor(h.id, locale) === key);
    // "?" always works, or nobody could switch the keys on again.
    if (!hit || (hit.id !== 'hotkeys' && localStorage.getItem(HOTKEYS_OFF))) return;
    e.preventDefault();
    run(hit.id);
  });

  useEffect(() => {
    window.addEventListener('keydown', onKey);
    const stop = listen('hotkeys', show);
    return () => {
      window.removeEventListener('keydown', onKey);
      stop();
    };
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="ui-overlay fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="ui-modal fixed left-1/2 top-[8vh] z-50 max-h-[84dvh] w-[calc(100vw-1.5rem)] max-w-xl -translate-x-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-2xl font-bold">{t('title')}</Dialog.Title>
              <p className="mt-1 text-slate-600 dark:text-slate-300">{t('text')}</p>
            </div>
            <Dialog.Close aria-label={t('close')} className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"><X size={20} /></Dialog.Close>
          </div>
          <ul className={`mt-5 grid gap-x-8 sm:grid-cols-2 ${off ? 'opacity-50' : ''}`}>
            {HOTKEYS.map((h) => (
              <li key={h.id} className="flex min-h-11 items-center gap-3">
                <kbd className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-b-4 border-slate-300 bg-slate-50 px-1.5 font-mono font-semibold dark:border-slate-600 dark:bg-slate-800">{keyFor(h.id, locale)}</kbd>
                {h[locale]}
              </li>
            ))}
          </ul>
          <label className="mt-5 flex min-h-11 cursor-pointer items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
            <input
              type="checkbox"
              checked={!off}
              onChange={(e) => {
                setOff(!e.target.checked);
                if (e.target.checked) localStorage.removeItem(HOTKEYS_OFF);
                else localStorage.setItem(HOTKEYS_OFF, '1');
              }}
              className="h-5 w-5 accent-blue-600"
            />
            {t('on')}
          </label>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
