"use client";

import { useTranslations } from 'next-intl';
import PageLayout from '@/components/core/layout/PageLayout';
import ChessBoardComponent from '@/components/chess/ChessBoard';

export default function ChessAnalysisPage() {
  const t = useTranslations('ChessAnalysisPage');

  return (
    <PageLayout title={t('title')} subtitle={t('subtitle')}>
      <div className="space-y-6">
        <p className="text-sm text-slate-600 dark:text-slate-300">{t('hint')}</p>
        <ChessBoardComponent
          showSidebar
          showFenPgnPanel
          showAnalysisTools
        />
      </div>
    </PageLayout>
  );
}
