import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import PageLayout from '@/components/core/layout/PageLayout';
import EncryptTeaser from '@/components/home/EncryptTeaser';
import { ProjectCard, ProjectFeature } from '@/components/projects/ProjectCard';
import { getProjects, type Locale } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => pageMetadata((await params).locale, '/projects');

export default async function ProjectsPage({ params }: Props) {
  setRequestLocale((await params).locale);
  const t = await getTranslations('Projects');
  const projects = await getProjects();
  return (
    <PageLayout title={t('title')} subtitle={t('subtitle')}>
      <div className="space-y-16 md:space-y-24">
        {projects.filter((p) => p.section === 'main').map((p, i) => <ProjectFeature key={p.id} project={p} index={i} />)}
      </div>
      <EncryptTeaser />
      <h2 className="text-3xl font-bold text-blue-700 dark:text-teal-200">{t('more')}</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.filter((p) => p.section === 'other').map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
      </div>
    </PageLayout>
  );
}
