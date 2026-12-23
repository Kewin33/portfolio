"use client";

import { useTranslations } from 'next-intl';
import DataEntry from '@/components/survey/entry/DataEntry';
import SurveyPage from '@/components/survey/SurveyPage';

export default function Page() {
  const t = useTranslations('SurveyTool');

  return (
    <SurveyPage title={t('dataTitle')} subtitle={t('dataSubtitle')} access="admin">
      <DataEntry />
    </SurveyPage>
  );
}
