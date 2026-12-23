import { useTranslations } from 'next-intl';
import PageLayout from '@/components/core/layout/PageLayout';
import ProjectGrid from '@/components/projects/ProjectGrid';

export default function ProjectsPage() {
  const t = useTranslations('Projects');
  return (
    <PageLayout title={t('title')} subtitle={t('subtitle')}>
      <ProjectGrid />
    </PageLayout>
  );
}
