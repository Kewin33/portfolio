"use client";

import { useLocale, useTranslations } from 'next-intl';
import { ExternalLink } from 'lucide-react';
import AuthGuard from '@/components/core/auth/AuthGuard';
import PageLayout from '@/components/core/layout/PageLayout';
import { PROJECTS } from '@/modules';

/** Page for a project that cannot be tried here. Texts live in messages under ProjectStories. */
export default function ProjectStory({ slug }: { slug: string }) {
  const locale = useLocale() as 'de' | 'en';
  const t = useTranslations('ProjectStories');
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return null;
  const parts = t.has(slug) ? (t.raw(slug) as { title: string; text: string }[]) : [];

  return (
    <AuthGuard requiredRole={project.status === 'draft' ? 'admin' : project.access}>
      <PageLayout title={project.title[locale]} subtitle={project.summary[locale]}>
        <div className="mx-auto max-w-3xl space-y-10">
          {parts.map((part) => (
            <section key={part.title}>
              <h2 className="text-2xl font-bold text-blue-700 dark:text-teal-200">{part.title}</h2>
              <p className="mt-3 text-lg leading-relaxed text-slate-700 dark:text-slate-200">{part.text}</p>
            </section>
          ))}
          {project.kind === 'link' && project.url && (
            <a href={project.url} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-600 px-5 font-medium text-white transition-colors hover:bg-blue-700">
              {t('open')} <ExternalLink size={18} />
            </a>
          )}
        </div>
      </PageLayout>
    </AuthGuard>
  );
}
