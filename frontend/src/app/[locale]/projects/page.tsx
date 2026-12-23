import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import PageLayout from '@/components/core/layout/PageLayout';
import { ProjectCard } from '@/components/projects/ProjectCard';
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
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
      </div>
    </PageLayout>
  );
}
