"use client";

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { FileDown } from 'lucide-react';
import PageLayout from '@/components/core/layout/PageLayout';
import AiIdeas from '@/components/bingo/AiIdeas';
import {
  createBingoPdf,
  generateBingoCards,
  hasUnprintable,
  MAX_CARDS,
  MIN_QUESTIONS,
  sanitizeQuestions,
} from '@/utils/bingoPdf';

export default function BingoGeneratorPage() {
  const t = useTranslations('BingoGenerator');
  const [rawQuestions, setRawQuestions] = useState(() => (t.raw('defaults') as string[]).join('\n'));
  const [cardInput, setCardInput] = useState('24');
  const [result, setResult] = useState<'done' | 'failed' | null>(null);

  const questions = sanitizeQuestions(rawQuestions.split('\n'));
  const missing = Math.max(0, MIN_QUESTIONS - questions.length);
  const cardCount = Number(cardInput);
  const validCount = Number.isInteger(cardCount) && cardCount >= 1 && cardCount <= MAX_CARDS;
  const reason = missing ? t('missing', { missing }) : validCount ? null : t('invalidCount', { max: MAX_CARDS });

  const createPdf = () => {
    try {
      const cards = generateBingoCards(questions, cardCount);
      createBingoPdf(cards, t('pdf.title'), t('pdf.subtitle')).save(`bingo-${cardCount}.pdf`);
      setResult('done');
    } catch (error) {
      console.error(error);
      setResult('failed');
    }
  };

  return (
    <PageLayout title={t('title')} subtitle={t('subtitle')}>
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-700 dark:bg-slate-900">
          <label htmlFor="questions" className="block text-lg font-semibold">{t('questions.title')}</label>
          <p id="questions-hint" className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t('questions.hint', { min: MIN_QUESTIONS })}
          </p>
          <textarea
            id="questions"
            aria-describedby="questions-hint"
            value={rawQuestions}
            onChange={(e) => {
              setRawQuestions(e.target.value);
              setResult(null);
            }}
            rows={12}
            placeholder={t('questions.placeholder')}
            className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base leading-7 dark:border-slate-600 dark:bg-slate-950"
          />
          <p className={`text-sm ${missing ? 'text-amber-700 dark:text-amber-300' : 'text-green-700 dark:text-green-300'}`}>
            {t('questions.count', { total: questions.length, min: MIN_QUESTIONS })}
          </p>
          {hasUnprintable(questions.join(' ')) && (
            <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">{t('questions.unprintable')}</p>
          )}

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="text-sm font-medium sm:w-40">
              {t('cardCount')}
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_CARDS}
                value={cardInput}
                onChange={(e) => {
                  setCardInput(e.target.value);
                  setResult(null);
                }}
                className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-base font-normal dark:border-slate-600 dark:bg-slate-950"
              />
            </label>
            <button
              type="button"
              onClick={createPdf}
              disabled={reason !== null}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-base font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 dark:disabled:bg-slate-800 dark:disabled:text-slate-300"
            >
              <FileDown size={20} aria-hidden />
              {t('create')}
            </button>
          </div>
          <p role="status" className="mt-3 text-sm text-slate-600 empty:hidden dark:text-slate-300">
            {reason ?? (result && t(result, { count: cardCount }))}
          </p>
        </section>

        <AiIdeas
          existing={questions}
          onAdd={(question) => {
            setRawQuestions((current) => sanitizeQuestions([...current.split('\n'), question]).join('\n'));
            setResult(null);
          }}
        />
      </div>
    </PageLayout>
  );
}
