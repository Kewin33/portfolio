"use client";

import { ArrowRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import Reveal from '@/components/ui/Reveal';
import { projectText, type Locale, type Project } from '@/lib/content';
import { toProjectImageSrc } from '@/lib/projectImages';
import { TechIcons } from './TechIcons';

const API = process.env.NEXT_PUBLIC_BACKEND_URL ?? '';

export function ProjectImage({ project, className }: { project: Project; className: string }) {
  const src = toProjectImageSrc(project.image ?? undefined, API);
  if (!src) return <span className={`block bg-gradient-to-br from-blue-200 to-blue-50 dark:from-teal-900 dark:to-slate-900 ${className}`} />;
  return <img src={src} alt="" loading="lazy" className={`object-cover ${className}`} />;
}

/** Small card: one in the grid of all projects. */
export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('Projects');
  const text = projectText(project, locale);
  return (
    <Reveal delay={(index % 3) * 0.07} className="h-full">
      <Link href={`/projects/${project.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-teal-100/15 dark:bg-slate-900/80">
        <span className="block overflow-hidden">
          <ProjectImage project={project} className="aspect-[16/9] w-full transition-transform duration-500 group-hover:scale-105" />
        </span>
        <span className="flex flex-1 flex-col p-5">
          <span className="text-xl font-semibold transition-colors group-hover:text-blue-700 dark:group-hover:text-teal-200">{text.title}</span>
          <span className="mt-2 flex-1 leading-relaxed text-slate-700 dark:text-slate-200">{text.summary}</span>
          <span className="mt-5 flex items-center justify-between gap-3">
            <TechIcons skills={project.skills} />
            <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-teal-200">
              {t(project.kind === 'link' && !project.demo ? 'read' : 'try')}
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </span>
        </span>
      </Link>
    </Reveal>
  );
}

/** Large card with an overlapping text box, alternating sides. */
export function ProjectFeature({ project, index }: { project: Project; index: number }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('Projects');
  const text = projectText(project, locale);
  const right = index % 2 === 1;
  return (
    <Reveal className={`lg:w-[82%] ${right ? 'lg:ml-auto' : ''}`}>
      <article className="group relative grid lg:grid-cols-12 lg:items-center">
        <div className={`overflow-hidden rounded-2xl shadow-xl shadow-slate-400/30 dark:shadow-black/30 lg:row-start-1 lg:col-span-8 ${right ? 'lg:col-start-5' : 'lg:col-start-1'}`}>
          <ProjectImage project={project} className="aspect-[16/9] w-full transition-transform duration-700 group-hover:scale-105" />
        </div>
        <div className={`relative z-10 mx-3 -mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-teal-100/15 dark:bg-teal-950 md:p-7 lg:row-start-1 lg:col-span-6 lg:mx-0 lg:mt-0 ${right ? 'lg:col-start-1' : 'lg:col-start-7'}`}>
          <h3 className="text-2xl font-bold md:text-3xl">
            {/* The link covers the whole card, so the picture can be clicked, too. */}
            <Link href={`/projects/${project.slug}`} className="transition-colors after:absolute after:inset-0 group-hover:text-blue-700 dark:group-hover:text-teal-200">{text.title}</Link>
          </h3>
          <p className="mt-3 text-lg leading-relaxed text-slate-700 dark:text-teal-50">{text.summary}</p>
          {text.highlight && <p className="mt-4 font-semibold text-blue-800 dark:text-teal-200">{text.highlight}</p>}
          <div className="mt-5 flex items-center justify-between gap-4">
            <TechIcons skills={project.skills} />
            <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap font-medium text-blue-700 dark:text-teal-200">
              {t(project.kind === 'link' && !project.demo ? 'read' : 'try')}
              <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </article>
    </Reveal>
  );
}
