"use client";

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowLeft, Plus, Save } from 'lucide-react';
import type { Question } from '../types';
import { primary, secondary } from '../styles';
import QuestionEditor from './QuestionEditor';
import { fitResults } from './results';

export default function SchemaEditor({ filename, questions, onChange, onSave, onBack }: {
  filename: string;
  questions: Question[];
  onChange: (questions: Question[]) => void;
  onSave: (questions: Question[]) => Promise<void>;
  onBack: () => void;
}) {
  const t = useTranslations('SurveyTool.schema');
  const [state, setState] = useState<'saved' | 'failed' | null>(null);

  const edit = (next: Question[]) => {
    setState(null);
    onChange(next);
  };

  const save = async () => {
    try {
      await onSave(questions.map(fitResults));
      setState('saved');
    } catch {
      setState('failed');
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <h2 className="break-words text-center text-xl font-semibold">{t('editingFile', { file: filename })}</h2>

      {questions.map((question, i) => (
        <QuestionEditor key={i} question={question} onChange={(next) => edit(questions.map((q, j) => (j === i ? next : q)))} />
      ))}

      {state && (
        <p
          role={state === 'failed' ? 'alert' : 'status'}
          className={`text-center text-sm ${state === 'failed' ? 'text-red-700 dark:text-red-300' : 'text-green-700 dark:text-green-300'}`}
        >
          {state === 'saved' ? t('saved', { file: filename }) : t('saveError')}
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => edit([...questions, { question: '', type: 'multiple', choice: [], subquestions: [], results: [] }])}
          className={secondary}
        >
          <Plus size={16} aria-hidden />
          {t('newQuestion')}
        </button>
        <button type="button" onClick={save} className={primary}>
          <Save size={16} aria-hidden />
          {t('save')}
        </button>
        <button type="button" onClick={onBack} className={secondary}>
          <ArrowLeft size={16} aria-hidden />
          {t('back')}
        </button>
      </div>
    </div>
  );
}
