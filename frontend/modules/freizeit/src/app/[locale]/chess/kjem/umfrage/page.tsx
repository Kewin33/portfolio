"use client";

import { useTranslations } from 'next-intl';
import { BarChart3, PencilLine, Workflow } from 'lucide-react';
import CollectionGrid from '@/components/content/CollectionGrid';
import SurveyPage from '@/components/survey/SurveyPage';
import { useUser } from '@/hooks/auth/useUser';
import { hasAccess } from '@/lib/access';

const ITEMS = [
  { id: 'analysis', key: 'analysis', href: '/chess/kjem/umfrage/auswertung', Icon: BarChart3, access: 'helper' },
  { id: 'data', key: 'data', href: '/chess/kjem/umfrage/eingeben', Icon: PencilLine, access: 'admin' },
  { id: 'schema', key: 'schema', href: '/chess/kjem/umfrage/schema', Icon: Workflow, access: 'admin' },
] as const;

export default function KjemSurveyDashboardPage() {
  const t = useTranslations('SurveyTool');
  const { user } = useUser();

  return (
    <SurveyPage title={t('title')} subtitle={t('subtitle')} access="helper">
      <CollectionGrid
        columns={3}
        items={ITEMS.filter((item) => hasAccess(user?.role, item.access)).map(({ id, key, href, Icon }) => ({
          id,
          href,
          title: t(`cards.${key}`),
          badgeIcon: <Icon className="h-8 w-8" strokeWidth={1.5} aria-hidden />,
        }))}
      />
    </SurveyPage>
  );
}
