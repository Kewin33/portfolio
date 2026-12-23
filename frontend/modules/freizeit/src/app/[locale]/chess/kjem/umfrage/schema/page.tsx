"use client";

import { useTranslations } from 'next-intl';
import SchemaPage from '@/components/survey/schema/SchemaPage';
import SurveyPage from '@/components/survey/SurveyPage';

export default function Page() {
  const t = useTranslations('SurveyTool');

  return (
    <SurveyPage title={t('schemaTitle')} subtitle={t('schemaSubtitle')} access="admin">
      <SchemaPage />
    </SurveyPage>
  );
}
