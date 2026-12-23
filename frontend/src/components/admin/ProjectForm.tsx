"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Choice } from '@/components/ui/Choice';
import { api } from '@/lib/api';
import type { Project } from '@/lib/content';
import { toProjectImageSrc } from '@/lib/projectImages';
import { techLabel, techTone } from '@/lib/techLabel';
import { Field, input, primary, quiet, reason } from './fields';

const API = process.env.NEXT_PUBLIC_BACKEND_URL ?? '';
const TEXTS = [['title', 1], ['summary', 2], ['highlight', 1], ['description', 3], ['story', 8]] as const;

export default function ProjectForm({ project, onSaved, onCancel }: { project: Partial<Project>; onSaved: () => void; onCancel: () => void }) {
  const t = useTranslations('Admin.projects');
  const [draft, setDraft] = useState(project);
  const [icons, setIcons] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (change: Partial<Project>) => setDraft((d) => ({ ...d, ...change }));
  const skills = draft.skills ?? [];

  useEffect(() => {
    fetch('/api/tech-icons').then((r) => r.json()).then((d: { icons: { src: string }[] }) => setIcons(d.icons.map((i) => i.src))).catch(() => {});
  }, []);

  async function attempt(work: () => Promise<void>) {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (e) {
      setError(t('failed', { error: reason(e) }));
    } finally {
      setBusy(false);
    }
  }
  const upload = (file: File) => attempt(async () => {
    const body = new FormData();
    body.append('file', file);
    body.append('projectTitle', draft.title || 'project');
    set({ image: (await api<{ url: string }>('/api/projects/upload-image', { method: 'POST', body })).url });
  });
  const save = () => attempt(async () => {
    // Empty links have to arrive as "nothing", an empty address as "choose one".
    const body = { ...draft, github: draft.github || null, demo: draft.demo || null, slug: draft.slug || undefined };
    await api(project.id ? `/api/projects/${project.id}` : '/api/projects', { method: project.id ? 'PATCH' : 'POST', body });
    onSaved();
  });
  const kinds = (['link', 'embed', 'module'] as const).map((value) => ({ value, label: t(`kinds.${value}`) }));
  const states = (['live', 'draft'] as const).map((value) => ({ value, label: t(`states.${value}`) }));
  const places = (['main', 'other'] as const).map((value) => ({ value, label: t(`sections.${value}`) }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      className="space-y-6 rounded-2xl bg-slate-100 p-5 dark:bg-slate-800 md:p-7"
    >
      <h2 className="text-xl font-bold">{project.id ? project.title : t('new')}</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5"><span className="block text-sm font-medium">{t('kind')}</span><Choice label={t('kind')} value={draft.kind ?? 'link'} onChange={(kind) => set({ kind })} options={kinds} /></div>
        <div className="space-y-1.5"><span className="block text-sm font-medium">{t('status')}</span><Choice label={t('status')} value={draft.status ?? 'live'} onChange={(status) => set({ status })} options={states} /></div>
        <div className="space-y-1.5"><span className="block text-sm font-medium">{t('section')}</span><Choice label={t('section')} value={draft.section ?? 'main'} onChange={(section) => set({ section })} options={places} /></div>
      </div>
      {TEXTS.map(([name, rows]) => (
        <div key={name} className="grid gap-4 md:grid-cols-2">
          {([[`${name}_de`, 'DE'], [name, 'EN']] as [keyof Project, string][]).map(([key, language]) => (
            <Field key={key} label={`${t(`fields.${name}`)} ${language}`} hint={language === 'DE' ? t(`hints.${name}`) : undefined}>
              {rows === 1
                ? <input className={input} required={key === 'title'} value={(draft[key] as string) ?? ''} onChange={(e) => set({ [key]: e.target.value })} />
                : <textarea className={input} rows={rows} value={(draft[key] as string) ?? ''} onChange={(e) => set({ [key]: e.target.value })} />}
            </Field>
          ))}
        </div>
      ))}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label={t('fields.slug')} hint={t('hints.slug')}><input className={input} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={draft.slug ?? ''} onChange={(e) => set({ slug: e.target.value })} /></Field>
        <Field label={t('fields.period')}><input className={input} value={draft.period ?? ''} onChange={(e) => set({ period: e.target.value })} /></Field>
        <Field label="GitHub"><input type="url" className={input} value={draft.github ?? ''} onChange={(e) => set({ github: e.target.value })} /></Field>
        <Field label={t('fields.demo')} hint={t('hints.demo')}><input type="url" className={input} value={draft.demo ?? ''} onChange={(e) => set({ demo: e.target.value })} /></Field>
      </div>
      <div className="flex flex-wrap items-end gap-5">
        {draft.image && <img src={toProjectImageSrc(draft.image, API)} alt="" className="h-24 rounded-lg object-cover" />}
        <Field label={t('fields.image')}><input type="file" accept="image/*" disabled={busy} onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} className="block min-h-11 text-sm file:mr-3 file:min-h-11 file:rounded-lg file:border-0 file:bg-slate-300 file:px-4 dark:file:bg-slate-600 dark:file:text-white" /></Field>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t('fields.skills')}</legend>
        <div className="flex flex-wrap gap-2">
          {icons.map((src) => {
            const on = skills.includes(src);
            return (
              <button key={src} type="button" aria-pressed={on} onClick={() => set({ skills: on ? skills.filter((s) => s !== src) : [...skills, src] })} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm transition-colors ${on ? 'border-blue-600 bg-blue-100 dark:border-blue-400 dark:bg-blue-950' : 'border-slate-300 dark:border-slate-600'}`}>
                <Image src={src} alt="" width={18} height={18} className={`h-[18px] w-[18px] ${techTone(src)}`} />{techLabel(src)}
              </button>
            );
          })}
        </div>
      </fieldset>
      {error && <p role="alert" className="text-red-700 dark:text-red-300">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={busy} className={primary}>{t(busy ? 'busy' : 'save')}</button>
        <button type="button" onClick={onCancel} className={quiet}>{t('cancel')}</button>
      </div>
    </form>
  );
}
