"use client";

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { loadSchema } from '../api';
import FilePicker from '../FilePicker';
import type { Question } from '../types';
import { useSchemas } from '../useSchemas';
import { muted } from '../styles';
import AnalysisHeader from './AnalysisHeader';
import QuestionCard from './QuestionCard';
import TextAnswerCard from './TextAnswerCard';
import type { Weights } from './stats';

export default function Analysis() {
  const t = useTranslations('SurveyTool.analysis');
  const { files, failed } = useSchemas();
  const [open, setOpen] = useState<{ file: string; questions: Question[] } | null>(null);
  const [error, setError] = useState('');
  const [weights, setWeights] = useState<Weights>({ mean: 1, sd: 0 });

  const load = async (file: string) => {
    setError('');
    try {
      const questions = await loadSchema(file);
      if (!Array.isArray(questions)) throw new Error(t('noData'));
      setOpen({ file, questions });
    } catch (e) {
      setError(`${t('loadError')}: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  if (!open) {
    return (
      <div className="space-y-4">
        {error && <p role="alert" className="text-center text-sm text-red-700 dark:text-red-300">{error}</p>}
        <FilePicker title={t('pickFileTitle')} hint={t('pickFileHint')} files={files} failed={failed} onSelect={load} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <AnalysisHeader filename={open.file} onReset={() => setOpen(null)} weights={weights} onWeights={setWeights} />
      {open.questions.map((question, i) =>
        question.type === 'text' ? (
          <TextAnswerCard key={`${open.file}-${i}`} question={question} number={i + 1} />
        ) : (
          <QuestionCard key={`${open.file}-${i}`} question={question} number={i + 1} weights={weights} />
        ),
      )}
      <p className={muted}>{t('footerHint')}</p>
    </div>
  );
}
