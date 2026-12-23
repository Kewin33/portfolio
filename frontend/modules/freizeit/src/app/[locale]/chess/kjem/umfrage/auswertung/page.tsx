"use client";

import { useTranslations } from 'next-intl';
import Analysis from '@/components/survey/analysis/Analysis';
import SurveyPage from '@/components/survey/SurveyPage';

export default function Page() {
  const t = useTranslations('SurveyTool');

  return (
    <SurveyPage title={t('analysisTitle')} subtitle={t('analysisSubtitle')} access="helper">
      <Analysis />
    </SurveyPage>
  );
}
