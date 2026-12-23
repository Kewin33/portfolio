"use client";

import { useTranslations } from 'next-intl';
import PageLayout from '@/components/core/layout/PageLayout';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations('Problems');
  return (
    <PageLayout title={t('errorTitle')} subtitle={t('errorText')}>
      <div className="flex justify-center">
        <button type="button" onClick={reset} className="min-h-12 rounded-xl bg-blue-600 px-6 font-medium text-white transition-colors hover:bg-blue-700">{t('again')}</button>
      </div>
    </PageLayout>
  );
}
