"use client";

import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { api } from '@/lib/api';
import { eventText, type CvEvent, type Locale } from '@/lib/content';
import CvForm from './CvForm';
import { danger, input, Message, primary, quiet, reason, type Notice } from './fields';

export type StoredEvent = CvEvent & { deletedAt: string | null };
type Data = { events: StoredEvent[]; tagColors: Record<string, string | null> };
const EVENTS = '/api/storage/timeline/events';

/** Entries of the CV page, its timeline and the PDF. */
export default function AdminCv() {
  const t = useTranslations('Admin.cv');
  const locale = useLocale() as Locale;
  const [data, setData] = useState<Data>({ events: [], tagColors: {} });
  const [editing, setEditing] = useState<Partial<StoredEvent> | null>(null);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);

  const load = useCallback(() => api<Data>(`${EVENTS}?include_deleted=true`).then(setData), []);
  useEffect(() => { load().catch((e) => setNotice({ text: reason(e), error: true })); }, [load]);
  const attempt = async (work: () => Promise<unknown>, done: string) => {
    try {
      await work();
      await load();
      setNotice({ text: done });
      return true;
    } catch (e) {
      setNotice({ text: t('failed', { error: reason(e) }), error: true });
      return false;
    }
  };

  const tags = Object.keys(data.tagColors);
  const found = [...data.events]
    .filter((e) => `${e.title} ${e.titleDe} ${e.place}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.start.localeCompare(a.start));
  const deleted = found.filter((e) => e.deletedAt);
  const row = (e: StoredEvent, buttons: React.ReactNode) => (
    <li key={e.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 py-3">
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-semibold">{eventText(e, locale).title}</p>
        <p className="text-sm text-slate-600 dark:text-slate-300">{e.start} – {e.end || t('open')} · {e.tags.join(', ')}</p>
      </div>
      {buttons}
    </li>
  );

  if (editing) {
    return <CvForm event={editing} tags={tags} notice={notice} onCancel={() => setEditing(null)} onSave={async (event) => { if (await attempt(() => api(EVENTS, { method: 'PUT', body: { events: [event] } }), t('saved'))) setEditing(null); }} />;
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <input type="search" aria-label={t('search')} placeholder={t('search')} value={query} onChange={(e) => setQuery(e.target.value)} className={`${input} sm:max-w-xs`} />
        <button type="button" onClick={() => { setNotice(null); setEditing({ tags: [] }); }} className={`${primary} inline-flex items-center gap-2 sm:ml-auto`}><Plus size={18} />{t('new')}</button>
      </div>
      <Message notice={notice} />
      <ul className="divide-y divide-slate-200 dark:divide-slate-700">
        {found.filter((e) => !e.deletedAt).map((e) => row(e, <>
          <button type="button" onClick={() => { setNotice(null); setEditing(e); }} className={quiet}>{t('edit')}</button>
          <button type="button" onClick={() => void attempt(() => api(`${EVENTS}/${e.id}/soft-delete`, { method: 'PATCH' }), t('moved'))} className={danger}>{t('delete')}</button>
        </>))}
      </ul>
      {deleted.length > 0 && (
        <details>
          <summary className="flex min-h-11 cursor-pointer items-center text-lg font-semibold">{t('trash', { count: deleted.length })}</summary>
          <ul className="divide-y divide-slate-200 dark:divide-slate-700">
            {deleted.map((e) => row(e, <>
              <button type="button" onClick={() => void attempt(() => api(`${EVENTS}/${e.id}/restore`, { method: 'PATCH' }), t('restored'))} className={quiet}>{t('restore')}</button>
              <button type="button" onClick={() => window.confirm(t('confirmDelete', { name: e.title })) && void attempt(() => api(`${EVENTS}/${e.id}`, { method: 'DELETE' }), t('gone'))} className={danger}>{t('forever')}</button>
            </>))}
          </ul>
        </details>
      )}
      <section>
        <h2 className="mb-3 text-lg font-semibold">{t('colours')}</h2>
        <div className="flex flex-wrap gap-3">
          {tags.map((tag) => (
            <label key={tag} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              {/* Saves when the picker closes, not on every movement of the pointer. */}
              <input type="color" key={data.tagColors[tag]} defaultValue={data.tagColors[tag] ?? '#94a3b8'} onBlur={(e) => e.target.value !== (data.tagColors[tag] ?? '#94a3b8') && void attempt(() => api('/api/storage/timeline/tags', { method: 'POST', body: { tag, color: e.target.value } }), t('saved'))} className="h-9 w-9 cursor-pointer rounded border-0 bg-transparent" />
              {tag}
            </label>
          ))}
        </div>
      </section>
    </div>
  );
}
