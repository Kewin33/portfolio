"use client";

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Popover } from 'radix-ui';
import { ArrowRight, Send } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { api } from '@/lib/api';
import { ask, TooManyQuestions, type ChatMessage, type Source } from '@/lib/chat';
import { togglePage } from '@/lib/encrypt';
import { listen, send as signal } from '@/lib/signals';
import Kiwin, { type Mood } from '@/components/kiwin/Kiwin';
import KiwinBubble from '@/components/kiwin/KiwinBubble';
import KiwinWalker from '@/components/kiwin/KiwinWalker';
import LocalModel from './LocalModel';

type Turn = { question: string; answer: string; sources: Source[]; state: 'thinking' | 'done' | 'unavailable' | 'limit' };

export default function ChatWidget() {
  const t = useTranslations('Chat');
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [local, setLocal] = useState(false);
  const [talking, setTalking] = useState(false);
  const running = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement | null>(null);
  const field = useRef<HTMLTextAreaElement | null>(null);
  const latest = turns.at(-1);
  const busy = latest?.state === 'thinking';
  const silent = busy && !latest?.answer;
  // No word after a few seconds: the server was asleep and is waking up.
  const [waking, setWaking] = useState(false);
  const mood: Mood = silent ? (waking ? 'sleep' : 'think') : latest?.state === 'unavailable' || latest?.state === 'limit' ? 'lost' : 'idle';

  useEffect(() => {
    if (!silent) return;
    const timer = setTimeout(() => setWaking(true), 6000);
    return () => {
      clearTimeout(timer);
      setWaking(false);
    };
  }, [silent]);

  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [turns]);
  useEffect(() => () => running.current?.abort(), []);

  const patch = (change: (turn: Turn) => Partial<Turn>) =>
    setTurns((list) => list.map((turn, i) => (i === list.length - 1 ? { ...turn, ...change(turn) } : turn)));

  async function send(question: string) {
    question = question.trim();
    if (!question || busy) return;
    const history: ChatMessage[] = turns.filter((x) => x.answer).flatMap((x) => [
      { role: 'user' as const, content: x.question },
      { role: 'assistant' as const, content: x.answer },
    ]);
    setInput('');
    setTurns((list) => [...list, { question, answer: '', sources: [], state: 'thinking' }]);
    running.current = new AbortController();
    const add = (text: string) => patch((turn) => ({ answer: turn.answer + text }));
    try {
      if (local) {
        const { items } = await api<{ items: (Source & { text: string })[] }>(`/api/search?locale=${locale}&q=${encodeURIComponent(question.slice(0, 100))}`);
        patch(() => ({ sources: items.filter((s, i) => items.findIndex((o) => o.href === s.href) === i).slice(0, 4) }));
        const { askLocal } = await import('@/lib/localModel');
        await askLocal(question, history, items.map((i) => `${i.title}: ${i.text}`).join('\n'), locale, add);
      } else {
        await ask(question, history, locale, (event) => {
          if (event.type === 'sources') patch(() => ({ sources: event.items }));
          if (event.type === 'text') add(event.text);
          if (event.type === 'unavailable') patch(() => ({ state: 'unavailable' }));
        }, running.current.signal);
      }
      patch((turn) => ({ state: turn.state === 'thinking' ? 'done' : turn.state }));
    } catch (err) {
      if ((err as Error).name !== 'AbortError') patch(() => ({ state: err instanceof TooManyQuestions ? 'limit' : 'unavailable' }));
    }
  }

  const openTool = (name: string) => {
    setOpen(false);
    // After the chat has closed: the page underneath is what gets encrypted.
    setTimeout(() => (name === 'encrypt' ? togglePage() : signal(name as 'terminal' | 'hotkeys' | 'palette' | 'explorer')), 250);
  };

  // Questions from the search arrive here.
  const receive = useEffectEvent((question?: string) => {
    setOpen(true);
    if (question) void send(question);
  });
  useEffect(() => listen('chat', receive), []);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      {!open && <KiwinBubble onOpen={() => setOpen(true)} onTalk={setTalking} />}
      {!open && <KiwinWalker stay={talking} />}
      <Popover.Trigger data-plain className="group fixed bottom-3 right-4 z-40 inline-flex h-12 items-center rounded-full border border-slate-200 bg-white px-5 font-medium text-slate-900 shadow-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:hover:border-teal-300">
        <span>{t(open ? 'close' : 'button')}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="end"
          sideOffset={12}
          collisionPadding={12}
          // Straight into the text field. On a phone that would pull up the keyboard over the examples.
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            if (matchMedia('(pointer: fine)').matches) field.current?.focus();
            else (e.currentTarget as HTMLElement).focus();
          }}
          // Keep the conversation while the visitor follows a link or uses the page.
          onInteractOutside={(e) => e.preventDefault()}
          aria-label={t('title')}
          className="ui-pop z-50 flex h-[min(620px,calc(100dvh-7rem))] w-[min(400px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <div className="flex items-center gap-4 bg-gradient-to-r from-blue-50 to-white px-5 py-4 dark:from-slate-900 dark:to-teal-950">
            <Kiwin mood={mood} className="h-24 w-20 shrink-0" />
            <div>
              <h2 className="text-lg font-semibold">{t('title')}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">{t('subtitle')}</p>
            </div>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-4" aria-live="polite">
            {turns.length === 0 && (
              <div className="flex flex-col items-start gap-2">
                {(['one', 'two', 'three', 'four'] as const).map((key) => (
                  <button key={key} type="button" onClick={() => void send(t(`examples.${key}`))} className="min-h-11 rounded-2xl bg-slate-100 px-4 py-2 text-left transition-colors hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-800 dark:hover:bg-blue-900/40 dark:hover:text-blue-200">
                    {t(`examples.${key}`)}
                  </button>
                ))}
              </div>
            )}
            {turns.map((turn, i) => (
              <div key={i} className="space-y-3">
                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-blue-600 px-4 py-2 text-white">{turn.question}</p>
                {turn.answer && <p className="whitespace-pre-wrap leading-relaxed">{turn.answer}</p>}
                {turn.state === 'thinking' && !turn.answer && <p className="animate-pulse text-slate-600 dark:text-slate-300">{t(waking ? 'waking' : turn.sources.length ? 'writing' : 'thinking')}</p>}
                {turn.state === 'limit' && <p>{t('limit')}</p>}
                {turn.state === 'unavailable' && <p>{t(turn.sources.length ? 'unavailableWithPages' : 'unavailable')}</p>}
                {turn.sources.length > 0 && (
                  <ul className="flex flex-col items-start gap-1">
                    {turn.sources.map((source) => (
                      <li key={source.href}>
                        {/* "#terminal" is no page: Kiwin opens it right here. */}
                        {source.href.startsWith('#') ? (
                          <button type="button" onClick={() => openTool(source.href.slice(1))} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 font-medium text-white transition-colors hover:bg-blue-700">
                            {t('openTool', { name: source.title })}
                          </button>
                        ) : (
                          <Link href={source.href} className="group inline-flex min-h-11 items-center gap-2 font-medium text-blue-700 dark:text-blue-300">
                            {source.title}
                            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            <div ref={end} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); void send(input); }} className="border-t border-slate-200 p-3 dark:border-slate-700">
            <div className="flex items-end gap-2">
              <textarea
                ref={field}
                aria-label={t('input')}
                placeholder={t('input')}
                rows={1}
                maxLength={500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void send(input);
                  }
                }}
                className="field-sizing-content max-h-32 min-h-11 flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3 py-2.5 placeholder:text-slate-600 dark:border-slate-600 dark:bg-slate-950 dark:placeholder:text-slate-300"
              />
              <button type="submit" disabled={!input.trim() || busy} aria-label={t('send')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:opacity-50">
                <Send size={18} />
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">{t('honest')}</p>
            <LocalModel active={local} onChange={setLocal} />
          </form>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
