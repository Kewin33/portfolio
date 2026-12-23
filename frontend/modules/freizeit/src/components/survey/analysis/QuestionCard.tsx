"use client";

import { useTranslations } from 'next-intl';
import type { Question } from '../types';
import { card, heading, muted } from '../styles';
import SubquestionCard from './SubquestionCard';
import { analyse, type Weights } from './stats';

const badge = 'rounded-lg border px-2 py-1';

export default function QuestionCard({ question, number, weights }: { question: Question; number: number; weights: Weights }) {
  const t = useTranslations('SurveyTool.analysis');
  const { numeric, excluded, rows, best, worst, polar } = analyse(question, weights);

  return (
    <article className={card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={muted}>{t('question')} {number}</p>
          <h2 className={heading}>{question.question}</h2>
          <p className={muted}>
            {numeric ? t('numericMode') : t('categoricalMode')}
            {excluded !== null && ` · ${t('excluded', { value: excluded })}`}
          </p>
        </div>
        {best && (
          <div className="text-right">
            <p className={muted}>{t('topSub')}</p>
            <p className="font-semibold">{best.label}</p>
            <p className={muted}>{t('rank')}: {best.rank!.toFixed(3)}</p>
          </div>
        )}
      </div>

      <div className="mt-4 space-y-3">
        {rows.map((row, i) => (
          <SubquestionCard key={`${row.label}-${i}`} row={row} />
        ))}
      </div>

      {best && worst && polar && (
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <span className={`${badge} border-green-300 bg-green-50 text-green-800 dark:border-green-700 dark:bg-green-950 dark:text-green-200`}>{t('best')}: {best.label}</span>
          <span className={`${badge} border-red-300 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-950 dark:text-red-200`}>{t('worst')}: {worst.label}</span>
          <span className={`${badge} border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200`}>{t('polar')}: {polar.label}</span>
        </div>
      )}
    </article>
  );
}
