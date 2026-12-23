"use client";

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { StoredEvent } from './AdminCv';
import { Field, input, Message, primary, quiet, type Notice } from './fields';

type Props = { event: Partial<StoredEvent>; tags: string[]; notice: Notice | null; onSave: (event: Partial<StoredEvent>) => Promise<void>; onCancel: () => void };

export default function CvForm({ event, tags, notice, onSave, onCancel }: Props) {
  const t = useTranslations('Admin.cv');
  const [draft, setDraft] = useState(event);
  const [busy, setBusy] = useState(false);
  const [tag, setTag] = useState('');
  const set = (change: Partial<StoredEvent>) => setDraft((d) => ({ ...d, ...change }));
  const chosen = draft.tags ?? [];
  const text = (key: 'title' | 'titleDe' | 'place' | 'placeDe', label: string, required = false) => (
    <Field label={label}><input className={input} required={required} value={draft[key] ?? ''} onChange={(e) => set({ [key]: e.target.value })} /></Field>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        void onSave({ ...draft, end: draft.end ?? '' }).finally(() => setBusy(false));
      }}
      className="space-y-5 rounded-2xl bg-slate-100 p-5 dark:bg-slate-800 md:p-7"
    >
      <h2 className="text-xl font-bold">{event.id ? event.title : t('new')}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {text('titleDe', `${t('title')} DE`)}
        {text('title', `${t('title')} EN`, true)}
        {text('placeDe', `${t('place')} DE`)}
        {text('place', `${t('place')} EN`)}
        <Field label={t('start')}><input type="date" required className={input} value={draft.start ?? ''} onChange={(e) => set({ start: e.target.value })} /></Field>
        <Field label={t('end')} hint={t('endHint')}><input type="date" min={draft.start} className={input} value={draft.end ?? ''} onChange={(e) => set({ end: e.target.value })} /></Field>
        <Field label={`${t('description')} DE`}><textarea rows={3} className={input} value={draft.descriptionDe ?? ''} onChange={(e) => set({ descriptionDe: e.target.value })} /></Field>
        <Field label={`${t('description')} EN`}><textarea rows={3} className={input} value={draft.description ?? ''} onChange={(e) => set({ description: e.target.value })} /></Field>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t('tags')} <span className="ml-2 font-normal text-slate-600 dark:text-slate-300">{t('tagsHint')}</span></legend>
        <div className="flex flex-wrap items-center gap-2">
          {[...new Set([...tags, ...chosen])].map((name) => (
            <button key={name} type="button" aria-pressed={chosen.includes(name)} onClick={() => set({ tags: chosen.includes(name) ? chosen.filter((x) => x !== name) : [...chosen, name] })} className={`min-h-11 rounded-full border px-4 text-sm transition-colors ${chosen.includes(name) ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 dark:border-slate-600'}`}>{name}</button>
          ))}
          <input aria-label={t('newTag')} placeholder={t('newTag')} value={tag} onChange={(e) => setTag(e.target.value)} onKeyDown={(e) => {
            if (e.key !== 'Enter' || !tag.trim()) return;
            e.preventDefault();
            set({ tags: [...new Set([...chosen, tag.trim()])] });
            setTag('');
          }} className={`${input} !w-52`} />
        </div>
      </fieldset>
      {notice?.error && <Message notice={notice} />}
      <div className="flex gap-3">
        <button type="submit" disabled={busy} className={primary}>{t('save')}</button>
        <button type="button" onClick={onCancel} className={quiet}>{t('cancel')}</button>
      </div>
    </form>
  );
}
