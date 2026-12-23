"use client";

import { useTranslations } from 'next-intl';
import { LinkList } from '@/components/content/PageList';
import AuthGuard from '@/components/core/auth/AuthGuard';
import PageLayout from '@/components/core/layout/PageLayout';
import { useUser } from '@/hooks/auth/useUser';
import { hasAccess } from '@/lib/access';

const PAGES = [
  { key: 'analysis', href: '/chess/kjem/umfrage/auswertung', access: 'helper' },
  { key: 'data', href: '/chess/kjem/umfrage/eingeben', access: 'admin' },
  { key: 'schema', href: '/chess/kjem/umfrage/schema', access: 'admin' },
] as const;

export default function KjemSurveyDashboardPage() {
  const t = useTranslations('SurveyTool');
  const { user } = useUser();
  const links = PAGES.filter((p) => hasAccess(user?.role, p.access)).map((p) => ({ href: p.href, label: t(`cards.${p.key}`), hint: t(`cards.${p.key}Hint`) }));

  return (
    <AuthGuard requiredRole="helper">
      <PageLayout title={t('title')} subtitle={t('subtitle')}><LinkList links={links} /></PageLayout>
    </AuthGuard>
  );
}
