import type { Metadata } from 'next';
import { ExternalLink, Github } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/routing';
import MarkdownContent from '@/components/content/MarkdownContent';
import PageLayout from '@/components/core/layout/PageLayout';
import ModuleFrame from '@/components/embed/ModuleFrame';
import ModuleGate from '@/components/embed/ModuleGate';
import { ProjectImage } from '@/components/projects/ProjectCard';
import { TechIcons } from '@/components/projects/TechIcons';
import { getProjects, projectText, type Locale } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { MODULES } from '@/modules';
import { moduleForPath } from '@/modules/types';

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export const generateStaticParams = async () => (await getProjects()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  return pageMetadata(locale, `/projects/${slug}`);
}

export default async function ProjectPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const projects = await getProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  if (!project) notFound();

  const own = moduleForPath(MODULES, `/projects/${slug}`);
  if (project.kind === 'module' && own) return <ModuleGate module={own} />;

  const t = await getTranslations('Projects');
  const text = projectText(project, locale);
  const next = projects[(index + 1) % projects.length];
  const embedded = project.kind === 'embed' && project.demo;
  const link = 'inline-flex min-h-12 items-center gap-2 rounded-xl px-5 font-medium transition-colors';

  return (
    <PageLayout title={text.title} subtitle={text.summary}>
      {embedded ? (
        <ModuleFrame title={text.title} url={embedded} className="h-[min(780px,85dvh)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-950" />
      ) : (
        <ProjectImage project={project} className="mx-auto max-h-[28rem] w-full max-w-4xl rounded-2xl shadow-xl" />
      )}
      <div className="mx-auto max-w-3xl space-y-8">
        {text.highlight && <p className="text-xl font-semibold text-blue-800 dark:text-teal-200">{text.highlight}</p>}
        <p className="text-lg leading-relaxed text-slate-700 dark:text-slate-200">{text.description}</p>
        {text.story && <MarkdownContent content={text.story} className="story" pClassName="text-lg leading-relaxed text-slate-700 dark:text-slate-200" />}
        <TechIcons skills={project.skills} words />
        <div className="flex flex-wrap gap-3">
          {project.demo && !embedded && <a href={project.demo} target="_blank" rel="noreferrer" className={`${link} bg-blue-600 text-white hover:bg-blue-700`}>{t('demo')} <ExternalLink size={18} /></a>}
          {project.github && <a href={project.github} target="_blank" rel="noreferrer" className={`${link} border border-slate-300 hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800`}><Github size={18} /> {t('code')}</a>}
        </div>
        <p className="border-t border-slate-200 pt-6 dark:border-slate-700">
          {t('next')} <Link href={`/projects/${next.slug}`} className="inline-flex min-h-11 items-center font-semibold text-blue-700 underline-offset-4 hover:underline dark:text-teal-200">{projectText(next, locale).title}</Link>
        </p>
      </div>
    </PageLayout>
  );
}
