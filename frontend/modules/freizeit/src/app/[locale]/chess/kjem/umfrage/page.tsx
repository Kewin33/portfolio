"use client";

import { useTranslations } from 'next-intl';
import BoardNav from '@/components/board/BoardNav';
import AuthGuard from '@/components/core/auth/AuthGuard';
import PageLayout from '@/components/core/layout/PageLayout';
import { useUser } from '@/hooks/auth/useUser';
import { hasAccess } from '@/lib/access';

const PAGES = [
  { key: 'analysis', href: '/chess/kjem/umfrage/auswertung', piece: 'q', square: 'c6', access: 'helper' },
  { key: 'data', href: '/chess/kjem/umfrage/eingeben', piece: 'r', square: 'f4', access: 'admin' },
  { key: 'schema', href: '/chess/kjem/umfrage/schema', piece: 'n', square: 'b3', access: 'admin' },
] as const;

export default function KjemSurveyDashboardPage() {
  const t = useTranslations('SurveyTool');
  const { user } = useUser();
  const stops = PAGES.filter((p) => hasAccess(user?.role, p.access)).map((p) => ({ ...p, label: t(`cards.${p.key}`), hint: t(`cards.${p.key}Hint`) }));

  return (
    <AuthGuard requiredRole="helper">
      <PageLayout title={t('title')} subtitle={t('subtitle')}><BoardNav stops={stops} /></PageLayout>
    </AuthGuard>
  );
}
