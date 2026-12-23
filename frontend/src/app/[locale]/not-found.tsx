import { useTranslations } from 'next-intl';
import HubBoard from '@/components/board/HubBoard';
import PageLayout from '@/components/core/layout/PageLayout';

export default function NotFound() {
  const t = useTranslations('Problems');
  return (
    <PageLayout title={t('missingTitle')} subtitle={t('missingText')}>
      <HubBoard places={{ '/': ['k', 'e2'], '/projects': ['q', 'd6'], '/cv': ['r', 'g5'], '/chess': ['n', 'b4'] }} />
    </PageLayout>
  );
}
