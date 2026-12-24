import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import PageLayout from '@/components/core/layout/PageLayout';
import { ProjectCard, ProjectFeature } from '@/components/projects/ProjectCard';
import { Link } from '@/i18n/routing';
import { getProjects, projectText, type Locale } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { grouped } from '@/lib/projectGroups';

/** The first ones get a large card, the same three as on the first page. */
const TOP = 3;

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, '/projects');

export default async function ProjectsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Projects');
  const projects = await getProjects();
  const top = projects.slice(0, TOP);
  return (
    <PageLayout title={t('title')} subtitle={t('subtitle')}>
      <div className="space-y-16 md:space-y-24">
        {top.map((p, i) => <ProjectFeature key={p.id} project={p} index={i} />)}
      </div>
      {grouped(projects).map((group) => {
        const above = group.projects.filter((p) => top.includes(p));
        return (
          <section key={group.id} id={group.id} className="scroll-mt-20">
            <h2 className="text-3xl font-bold text-blue-700 dark:text-teal-200">{group.label[locale]}</h2>
            <p className="mt-1 text-lg text-slate-600 dark:text-slate-300">{group.hint[locale]}</p>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {group.projects.filter((p) => !top.includes(p)).map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
            </div>
            {above.length > 0 && (
              <p className="mt-4 flex flex-wrap items-center gap-x-4 text-slate-600 dark:text-slate-300">
                {t('alsoHere')}
                {above.map((p) => <Link key={p.id} href={`/projects/${p.slug}`} className="inline-flex min-h-11 items-center font-semibold text-blue-700 underline-offset-4 hover:underline dark:text-teal-200">{projectText(p, locale).title}</Link>)}
              </p>
            )}
          </section>
        );
      })}
    </PageLayout>
  );
}
