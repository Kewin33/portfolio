"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { Dialog } from 'radix-ui';
import { X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { useNav } from '@/components/core/SiteContext';
import type { Locale } from '@/lib/content';
import { CV_FILES } from '@/lib/cv';
import { togglePage } from '@/lib/encrypt';
import { find, follow, listing, rootFolder, tree } from '@/lib/folders';
import { visibleTo } from '@/lib/navigation';
import { listen, send } from '@/lib/signals';
import HireShow from './HireShow';

type Line = { prompt: string; input: string; output: string; show?: 'hire' };
const COMMANDS = ['help', 'whoami', 'pwd', 'ls', 'cd', 'tree', 'open', 'cv', 'encrypt', 'knights', 'sudo hire alex', 'clear', 'exit'];

/** A small toy for people who like terminals. Opens with its button or Ctrl and the key left of the 1. */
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
  const [at, setAt] = useState<string[]>([]);
  const end = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.ctrlKey || e.altKey || e.metaKey || e.code !== 'Backquote') return;
      e.preventDefault();
      setOpen((o) => !o);
    };
    window.addEventListener('keydown', onKey);
    const stop = listen('terminal', () => setOpen(true));
    return () => {
      window.removeEventListener('keydown', onKey);
      stop();
    };
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [lines]);

  const root = useMemo(() => rootFolder(visibleTo(nav, role), locale), [nav, role, locale]);
  const prompt = `~${at.map((name) => `/${name}`).join('')} $`;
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
      case 'help': return t.raw('help');
      case 'whoami': return t('whoami');
      case 'pwd': return `~${at.map((name) => `/${name}`).join('')}`;
      case 'ls':
      case 'tree': {
        const path = rest ? follow(root, at, rest) : at;
        const folder = path && find(root, path);
        if (!folder) return t('noPage', { name: rest });
        return command === 'tree' ? tree(folder) : listing(folder) || folder.name;
      }
      case 'cd': {
        const path = follow(root, at, rest || '~');
        if (!path) return t('noPage', { name: rest });
        if (path.length && !find(root, path)?.children.length) return t('noFolder', { name: rest });
        setAt(path);
        return '';
      }
      case 'open': {
        const path = follow(root, at, rest || '.');
        const page = path && find(root, path);
        if (!page) return t('noPage', { name: rest });
        leave(() => router.push(page.href));
        return t('opening', { name: page.label });
      }
      case 'cv': window.open(`/cv/${CV_FILES[locale]}`, '_blank'); return t('opening', { name: 'PDF' });
      case 'encrypt': leave(togglePage); return '';
      case 'knights': send('knights'); return '♞';
      case 'sudo': return t('sudo');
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
        <Dialog.Content aria-describedby={undefined} className="ui-modal fixed left-1/2 top-[12vh] z-50 flex h-[min(560px,76dvh)] w-[calc(100vw-1.5rem)] max-w-2xl -translate-x-1/2 flex-col overflow-hidden rounded-2xl bg-slate-950 font-mono text-[15px] text-slate-100 shadow-2xl ring-1 ring-slate-700">
          <div className="flex items-center justify-between bg-slate-900 pl-4">
            <Dialog.Title className="text-sm text-slate-300">alex@portfolio</Dialog.Title>
            <Dialog.Close aria-label={t('close')} className="flex h-11 w-11 items-center justify-center text-slate-300 transition-colors hover:text-white"><X size={18} /></Dialog.Close>
          </div>
          <div className="flex-1 overflow-y-auto p-4" aria-live="polite">
            <p className="text-slate-300">{t('welcome')}</p>
            {lines.map((line, i) => (
              <div key={i} className="mt-2">
                <p><span className="text-teal-300">{line.prompt}</span> {line.input}</p>
                {line.show ? <HireShow /> : <p className="whitespace-pre-wrap break-words text-slate-300">{line.output}</p>}
              </div>
            ))}
            <form
              className="mt-2 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const show = input.trim().toLowerCase() === 'sudo hire alex' ? 'hire' as const : undefined;
                const output = show ? '' : execute(input);
                if (output !== null) setLines((l) => [...l, { prompt, input, output, show }]);
                if (input.trim()) setPast((p) => [...p, input]);
                setCursor(0);
                setInput('');
              }}
            >
              <label htmlFor="terminal-input" className="shrink-0 text-teal-300">{prompt}</label>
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
                  if (e.key === 'Tab' && !e.shiftKey && input) {
                    // Completes commands first, then the names in this folder.
                    const [, start, part] = /^((?:ls|cd|open|tree)\s+(?:.*\/)?)(.*)$/.exec(input) ?? [];
                    const folder = start === undefined ? null : find(root, follow(root, at, start.replace(/^\S+\s+/, '') || '.') ?? []);
                    const guess = folder ? folder.children.find((c) => c.name.startsWith(part.toLowerCase())) : COMMANDS.find((c) => c.startsWith(input));
                    if (guess) {
                      e.preventDefault();
                      // The dialog would move the focus to its close button.
                      e.stopPropagation();
                      setInput(typeof guess === 'string' ? guess : `${start}${guess.name}${guess.children.length ? '/' : ''}`);
                    }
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
