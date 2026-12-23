"use client";

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Lightbulb, Loader2, Plus } from 'lucide-react';
import { api, ApiError } from '@/lib/api';

/** Asks the backend for more questions. The page works fully without it. */
export default function AiIdeas({ existing, onAdd }: { existing: string[]; onAdd: (question: string) => void }) {
  const t = useTranslations('BingoGenerator.ai');
  const locale = useLocale();
  const [topic, setTopic] = useState('');
  const [items, setItems] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<'busy' | 'unavailable' | 'empty' | null>(null);

  const known = new Set(existing.map((q) => q.toLowerCase()));
  const open = items.filter((item) => !known.has(item.toLowerCase()));

  const fetchIdeas = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const data = await api<{ items: string[] }>('/api/ai/bingo', {
        method: 'POST',
        body: { topic: topic.trim(), existing: existing.slice(-60).map((q) => q.slice(0, 120)), count: 10, locale },
        signal: AbortSignal.timeout(90_000),
      });
      setItems(data.items);
      if (!data.items.some((item) => !known.has(item.toLowerCase()))) setMessage('empty');
    } catch (error) {
      setMessage(error instanceof ApiError && error.status === 429 ? 'busy' : 'unavailable');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-700 dark:bg-slate-900">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <Lightbulb size={20} aria-hidden /> {t('title')}
      </h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t('description')}</p>

      <form onSubmit={fetchIdeas} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="min-w-0 flex-1 text-sm font-medium">
          {t('topic')}
          <input
            type="text"
            value={topic}
            maxLength={200}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={t('topicPlaceholder')}
            className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base font-normal dark:border-slate-600 dark:bg-slate-950"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-blue-600 px-4 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-60 dark:border-blue-400 dark:text-blue-300 dark:hover:bg-slate-800"
        >
          {loading && <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden />}
          {loading ? t('loading') : t('fetch')}
        </button>
      </form>

      <p role="status" className="mt-3 text-sm text-slate-600 empty:hidden dark:text-slate-300">
        {loading ? t('wait') : message ? t(message) : ''}
      </p>

      {open.length > 0 && (
        <ul className="mt-4 space-y-2">
          {open.map((item) => (
            <li key={item}>
              <button
                type="button"
                onClick={() => onAdd(item)}
                aria-label={t('add', { question: item })}
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2 text-left text-sm hover:border-blue-600 dark:border-slate-700 dark:hover:border-blue-400"
              >
                <span>{item}</span>
                <Plus size={18} className="shrink-0 text-blue-700 dark:text-blue-300" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
