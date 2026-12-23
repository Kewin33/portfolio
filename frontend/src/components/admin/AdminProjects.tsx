"use client";

import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { api } from '@/lib/api';
import { projectText, type Locale, type Project } from '@/lib/content';
import { toProjectImageSrc } from '@/lib/projectImages';
import { danger, Message, primary, quiet, reason, type Notice } from './fields';
import ProjectForm from './ProjectForm';

const API = process.env.NEXT_PUBLIC_BACKEND_URL ?? '';

export default function AdminProjects() {
  const t = useTranslations('Admin.projects');
  const locale = useLocale() as Locale;
  const [projects, setProjects] = useState<Project[]>([]);
  const [editing, setEditing] = useState<Partial<Project> | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const load = useCallback(() => api<{ projects: Project[] }>('/api/projects').then((d) => setProjects(d.projects)), []);
  const attempt = async (work: () => Promise<unknown>, done?: string) => {
    try {
      await work();
      await load();
      if (done) setNotice({ text: done });
    } catch (e) {
      setNotice({ text: t('failed', { error: reason(e) }), error: true });
    }
  };
  useEffect(() => { load().catch((e) => setNotice({ text: reason(e), error: true })); }, [load]);

  const move = (list: Project[], from: number, to: number) => {
    const next = [...list];
    next.splice(to, 0, ...next.splice(from, 1));
    void attempt(() => api('/api/projects/reorder', { method: 'PUT', body: { items: next.map(({ id }, index) => ({ id, index })) } }));
  };

  if (editing) {
    return <ProjectForm key={editing.id ?? 'new'} project={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); void attempt(async () => {}, t('saved')); }} />;
  }
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Message notice={notice} />
        <button type="button" onClick={() => setEditing({ section: 'other', status: 'draft' })} className={`${primary} inline-flex items-center gap-2`}><Plus size={18} />{t('new')}</button>
      </div>
      {(['main', 'other'] as const).map((section) => {
        const list = projects.filter((p) => p.section === section);
        return (
          <section key={section}>
            <h2 className="mb-2 text-xl font-bold">{t(`sections.${section}`)}</h2>
            <ul className="divide-y divide-slate-200 dark:divide-slate-700">
              {list.map((p, i) => (
                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                  {p.image ? <img src={toProjectImageSrc(p.image, API)} alt="" className="h-14 w-24 rounded-lg object-cover" /> : <span className="h-14 w-24 rounded-lg bg-slate-200 dark:bg-slate-700" />}
                  <div className="min-w-0 flex-1 basis-52">
                    <p className="font-semibold">{projectText(p, locale).title}{p.status === 'draft' && <span className="ml-2 rounded-full bg-amber-200 px-2 py-0.5 text-xs text-amber-950">{t('states.draft')}</span>}</p>
                    <p className="truncate text-sm text-slate-600 dark:text-slate-300">/projects/{p.slug}</p>
                  </div>
                  <button type="button" disabled={i === 0} aria-label={t('up', { name: p.title })} onClick={() => move(list, i, i - 1)} className={quiet}><ArrowUp size={18} /></button>
                  <button type="button" disabled={i === list.length - 1} aria-label={t('down', { name: p.title })} onClick={() => move(list, i, i + 1)} className={quiet}><ArrowDown size={18} /></button>
                  <button type="button" onClick={() => setEditing(p)} className={quiet}>{t('edit')}</button>
                  <button type="button" onClick={() => window.confirm(t('confirmDelete', { name: p.title })) && void attempt(() => api(`/api/projects/${p.id}`, { method: 'DELETE' }), t('deleted'))} className={danger}>{t('delete')}</button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
