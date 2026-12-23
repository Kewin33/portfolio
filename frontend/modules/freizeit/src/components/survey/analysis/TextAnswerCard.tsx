"use client";

import { useTranslations } from 'next-intl';
import type { Question } from '../types';
import { card, heading, muted } from '../styles';
import Bar from './Bar';
import { countAnswers } from './stats';

export default function TextAnswerCard({ question, number }: { question: Question; number: number }) {
  const t = useTranslations('SurveyTool.analysis');
  const answers = countAnswers(question.results ?? []);
  const total = answers.reduce((n, [, count]) => n + count, 0) || 1;

  return (
    <article className={card}>
      <p className={muted}>{t('question')} {number}</p>
      <h2 className={heading}>{question.question}</h2>
      <p className={`mb-4 ${muted}`}>{t('textAnswers')}</p>

      {answers.length === 0 ? (
        <p className={`italic ${muted}`}>{t('noAnswers')}</p>
      ) : (
        <ul className="space-y-2">
          {answers.map(([text, count]) => (
            <li key={text} className="flex items-center gap-2">
              <span className="min-w-0 flex-1 break-words">{text}</span>
              <span className={muted}>×{count}</span>
              <span className="flex w-1/3"><Bar share={count / total} /></span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
