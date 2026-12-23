"use client";

import { useEffect, useRef, useState } from 'react';
import { Dialog } from 'radix-ui';
import { X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { useNav } from '@/components/core/SiteContext';
import { hasAccess } from '@/lib/access';
import type { Locale } from '@/lib/content';
import { CV_FILES } from '@/lib/cv';
import { togglePage } from '@/lib/encrypt';
import { flatten } from '@/lib/navigation';
import { listen, send } from '@/lib/signals';

type Line = { input?: string; output: string };
const NAMES = ['help', 'whoami', 'ls', 'open', 'cv', 'encrypt', 'knights', 'sudo', 'clear', 'exit'];

/** A small toy for people who like terminals. Opens from the search. */
export default function Terminal() {
  const t = useTranslations('Terminal');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const { nav, role } = useNav();
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [past, setPast] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const end = useRef<HTMLDivElement | null>(null);

  useEffect(() => listen('terminal', () => setOpen(true)), []);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [lines]);

  const pages = flatten(nav).filter((n) => hasAccess(role, n.access));
  const leave = (then: () => void) => {
    setOpen(false);
    setTimeout(then, 250);
  };

  /** Returns what to print, or null to print nothing. */
  function execute(line: string): string | null {
    const [command, ...args] = line.trim().split(/\s+/);
    const rest = args.join(' ').toLowerCase();
    switch (command.toLowerCase()) {
      case '': return '';
      case 'help': return t('help');
      case 'whoami': return t('whoami');
      case 'ls': return pages.map((p) => p.href).join('\n');
      case 'cd':
      case 'open': {
        const page = pages.find((p) => p.href === rest || p.href === `/${rest}`) ?? (rest ? pages.find((p) => p.href.includes(rest)) : undefined);
        if (!page) return t('noPage', { name: rest || '?' });
        leave(() => router.push(page.href));
        return t('opening', { name: page.label[locale] });
      }
      case 'cv': window.open(`/cv/${CV_FILES[locale]}`, '_blank'); return t('opening', { name: 'PDF' });
      case 'encrypt': leave(togglePage); return '';
      case 'knights': send('knights'); return '♞';
      case 'sudo': return rest === 'hire alex' ? t('hire') : t('sudo');
      case 'rm': return t('rm');
      case 'vim':
      case 'vi': return t('vim');
      case 'clear': setLines([]); return null;
      case 'exit': setOpen(false); return null;
      default: return t('unknown', { name: command });
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="ui-overlay fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content aria-describedby={undefined} className="ui-modal fixed left-1/2 top-[12vh] z-50 flex h-[min(480px,70dvh)] w-[calc(100vw-1.5rem)] max-w-2xl -translate-x-1/2 flex-col overflow-hidden rounded-2xl bg-slate-950 font-mono text-[15px] text-slate-100 shadow-2xl ring-1 ring-slate-700">
          <div className="flex items-center justify-between bg-slate-900 pl-4">
            <Dialog.Title className="text-sm text-slate-300">alex@portfolio</Dialog.Title>
            <Dialog.Close aria-label={t('close')} className="flex h-11 w-11 items-center justify-center text-slate-300 transition-colors hover:text-white"><X size={18} /></Dialog.Close>
          </div>
          <div className="flex-1 overflow-y-auto p-4" aria-live="polite">
            <p className="text-slate-300">{t('welcome')}</p>
            {lines.map((line, i) => (
              <div key={i} className="mt-2">
                {line.input !== undefined && <p><span className="text-teal-300">$</span> {line.input}</p>}
                <p className="whitespace-pre-wrap text-slate-300">{line.output}</p>
              </div>
            ))}
            <form
              className="mt-2 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const output = execute(input);
                if (output !== null) setLines((l) => [...l, { input, output }]);
                if (input.trim()) setPast((p) => [...p, input]);
                setCursor(0);
                setInput('');
              }}
            >
              <label htmlFor="terminal-input" className="text-teal-300">$</label>
              <input
                id="terminal-input"
                autoFocus
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label={t('input')}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    const next = Math.min(past.length, Math.max(0, cursor + (e.key === 'ArrowUp' ? 1 : -1)));
                    setCursor(next);
                    setInput(next ? past[past.length - next] : '');
                  }
                  const guess = input && NAMES.find((n) => n.startsWith(input) && n !== input);
                  if (e.key === 'Tab' && !e.shiftKey && guess) {
                    e.preventDefault();
                    setInput(guess);
                  }
                }}
                className="min-w-0 flex-1 bg-transparent text-base !outline-none"
              />
            </form>
            <div ref={end} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
