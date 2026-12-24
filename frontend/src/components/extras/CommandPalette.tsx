"use client";

import { useEffect, useRef, useState } from 'react';
import { Dialog } from 'radix-ui';
import { CornerDownLeft, Download, Languages, Lock, Mail, MessageCircle, Moon, Search, Footprints, Keyboard, SquareTerminal, type LucideIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/routing';
import { useNav } from '@/components/core/SiteContext';
import { hasAccess } from '@/lib/access';
import type { Locale } from '@/lib/content';
import { CV_FILES } from '@/lib/cv';
import { togglePage } from '@/lib/encrypt';
import { flatten } from '@/lib/navigation';
import { STILL } from '@/components/kiwin/KiwinWalker';
import { keyFor } from '@/lib/hotkeys';
import { listen, send } from '@/lib/signals';
import { toggleTheme } from '@/lib/theme';

type Entry = { id: string; label: string; hint: string; hotkey?: string; icon?: LucideIcon; run: () => void };

const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

/** Search for every page and command. Opens with Ctrl K or the button in the header. */
export default function CommandPalette() {
  const t = useTranslations('Palette');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const path = usePathname();
  const { nav, role } = useNav();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const list = useRef<HTMLUListElement | null>(null);

  const change = (next: boolean) => {
    setOpen(next);
    setQuery('');
    setSelected(0);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuery('');
        setSelected(0);
        setOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    const stop = listen('palette', () => setOpen(true));
    return () => {
      window.removeEventListener('keydown', onKey);
      stop();
    };
  }, []);

  const pages: Entry[] = flatten(nav)
    .filter((n) => hasAccess(role, n.access))
    .map((n) => ({ id: n.href, label: n.label[locale], hint: n.hint[locale], hotkey: keyFor(n.href, locale), run: () => router.push(n.href) }));
  const commands: Entry[] = [
    { id: 'pdf', icon: Download, run: () => window.open(`/cv/${CV_FILES[locale]}`, '_blank') },
    { id: 'mail', icon: Mail, run: () => window.location.assign('mailto:qingzhi1002@gmail.com') },
    { id: 'theme', icon: Moon, run: toggleTheme },
    { id: 'language', icon: Languages, run: () => router.replace(path, { locale: locale === 'de' ? 'en' : 'de' }) },
    // After the dialog has closed, so that its text is not part of the show.
    { id: 'encrypt', icon: Lock, run: () => setTimeout(togglePage, 250) },
    { id: 'kiwin', icon: Footprints, run: () => (localStorage.getItem(STILL) ? localStorage.removeItem(STILL) : localStorage.setItem(STILL, '1')) },
    { id: 'terminal', icon: SquareTerminal, run: () => send('terminal') },
    { id: 'hotkeys', icon: Keyboard, run: () => setTimeout(() => send('hotkeys'), 250) },
  ].map((c) => ({ ...c, label: t(`commands.${c.id}.label`), hint: t(`commands.${c.id}.hint`), hotkey: keyFor(c.id, locale) }));

  const words = plain(query).split(/\s+/).filter(Boolean);
  const matches = [...pages, ...commands]
    .filter((e) => words.every((w) => plain(`${e.label} ${e.hint} ${e.id}`).includes(w)))
    // A hit in the name counts more than one in the explanation.
    .sort((a, b) => (words[0] ? Number(plain(b.label).includes(words[0])) - Number(plain(a.label).includes(words[0])) : 0));
  if (query.trim().length > 2) matches.push({ id: 'ask', icon: MessageCircle, label: t('ask', { query: query.trim() }), hint: t('askHint'), run: () => send('chat', query.trim()) });

  const run = (entry?: Entry) => {
    if (!entry) return;
    change(false);
    entry.run();
  };
  const move = (step: number) => {
    const next = (selected + step + matches.length) % Math.max(1, matches.length);
    setSelected(next);
    list.current?.children[next]?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Portal>
        <Dialog.Overlay className="ui-overlay fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="ui-modal fixed left-1/2 top-[10vh] z-50 flex max-h-[75dvh] w-[calc(100vw-1.5rem)] max-w-xl -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <Dialog.Title className="sr-only">{t('open')}</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-700">
            <Search size={20} className="shrink-0 text-slate-500 dark:text-slate-400" />
            <input
              autoFocus
              role="combobox"
              aria-expanded
              aria-controls="palette-list"
              aria-activedescendant={matches[selected] ? `palette-${selected}` : undefined}
              aria-label={t('open')}
              placeholder={t('placeholder')}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelected(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                  e.preventDefault();
                  move(e.key === 'ArrowDown' ? 1 : -1);
                }
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  run(matches[selected]);
                }
              }}
              className="min-h-14 flex-1 bg-transparent text-lg !outline-none placeholder:text-slate-500 dark:placeholder:text-slate-400"
            />
          </div>
          <ul ref={list} id="palette-list" role="listbox" aria-label={t('results')} className="overflow-y-auto p-2">
            {matches.map((entry, i) => {
              const Icon = entry.icon;
              return (
                <li
                  key={entry.id}
                  id={`palette-${i}`}
                  role="option"
                  aria-selected={i === selected}
                  onMouseMove={() => i !== selected && setSelected(i)}
                  onClick={() => run(entry)}
                  className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 ${i === selected ? 'bg-blue-50 dark:bg-blue-900/40' : ''}`}
                >
                  {Icon && <Icon size={18} className="shrink-0 text-blue-700 dark:text-teal-200" />}
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{entry.label}</span>
                    <span className="block truncate text-sm text-slate-600 dark:text-slate-300">{entry.hint}</span>
                  </span>
                  {entry.hotkey && <kbd className="hidden rounded-md border border-slate-300 px-2 py-0.5 font-mono text-xs dark:border-slate-600 sm:inline">{entry.hotkey}</kbd>}
                  {i === selected && <CornerDownLeft size={16} className="shrink-0 text-slate-500 dark:text-slate-400" />}
                </li>
              );
            })}
          </ul>
          {matches.length === 0 && <p role="status" className="px-5 pb-6 text-slate-600 dark:text-slate-300">{t('nothing')}</p>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
